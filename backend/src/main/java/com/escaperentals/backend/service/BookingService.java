package com.escaperentals.backend.service;

import com.escaperentals.backend.dto.request.BookingRequest;
import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.BookingResponse;
import com.escaperentals.backend.entity.*;
import com.escaperentals.backend.enums.BookingStatus;
import com.escaperentals.backend.enums.NotificationType;
import com.escaperentals.backend.enums.PropertyStatus;
import com.escaperentals.backend.exception.BadRequestException;
import com.escaperentals.backend.exception.ForbiddenException;
import com.escaperentals.backend.exception.ResourceNotFoundException;
import com.escaperentals.backend.repository.*;
import com.escaperentals.backend.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;
    private final EntityMapper entityMapper;

    public BookingResponse createBooking(BookingRequest request, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Property property = propertyRepository.findById(request.getPropertyId())
            .orElseThrow(() -> new ResourceNotFoundException("Property", "id", request.getPropertyId()));

        // Validations
        if (property.getStatus() != PropertyStatus.APPROVED) {
            throw new BadRequestException("This property is not available for booking.");
        }
        if (!property.getIsAvailable()) {
            throw new BadRequestException("This property is not currently available.");
        }
        if (property.getHost().getId().equals(userId)) {
            throw new BadRequestException("You cannot book your own property.");
        }
        if (request.getCheckInDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Check-in date cannot be in the past.");
        }
        if (!request.getCheckOutDate().isAfter(request.getCheckInDate())) {
            throw new BadRequestException("Check-out date must be after check-in date.");
        }
        if (request.getGuestCount() != null && request.getGuestCount() > property.getMaxGuests()) {
            throw new BadRequestException("Guest count exceeds property capacity of " + property.getMaxGuests() + " guests.");
        }

        // Check for overlapping bookings
        boolean hasConflict = bookingRepository.hasOverlappingBookings(
            property.getId(), request.getCheckInDate(), request.getCheckOutDate()
        );
        if (hasConflict) {
            throw new BadRequestException("Property is not available for the selected dates.");
        }

        long totalNights = ChronoUnit.DAYS.between(request.getCheckInDate(), request.getCheckOutDate());
        BigDecimal totalAmount = property.getPricePerNight().multiply(BigDecimal.valueOf(totalNights));

        // Determine booking status based on host's configuration
        BookingStatus initialStatus = property.getHost().getBookingConfirmationType() == User.BookingConfirmationType.AUTOMATIC
            ? BookingStatus.CONFIRMED : BookingStatus.PENDING;

        Booking booking = Booking.builder()
            .user(user)
            .property(property)
            .checkInDate(request.getCheckInDate())
            .checkOutDate(request.getCheckOutDate())
            .totalNights((int) totalNights)
            .pricePerNight(property.getPricePerNight())
            .totalAmount(totalAmount)
            .status(initialStatus)
            .guestCount(request.getGuestCount())
            .specialRequests(request.getSpecialRequests())
            .build();

        Booking savedBooking = bookingRepository.save(booking);

        // Notifications
        if (initialStatus == BookingStatus.CONFIRMED) {
            notificationService.createNotification(user, "Booking Confirmed!",
                "Your booking for " + property.getTitle() + " has been automatically confirmed.",
                NotificationType.BOOKING_CONFIRMED, savedBooking.getId(), "BOOKING");
            emailService.sendBookingConfirmationEmail(user, savedBooking);
        } else {
            notificationService.createNotification(user, "Booking Request Submitted",
                "Your booking request for " + property.getTitle() + " is pending host approval.",
                NotificationType.BOOKING_REQUEST, savedBooking.getId(), "BOOKING");
            notificationService.createNotification(property.getHost(), "New Booking Request",
                user.getFullName() + " has requested to book your property: " + property.getTitle(),
                NotificationType.BOOKING_REQUEST, savedBooking.getId(), "BOOKING");
            emailService.sendBookingRequestEmail(property.getHost(), user.getFullName(), property.getTitle());
        }

        return entityMapper.toBookingResponse(savedBooking);
    }

    public Page<BookingResponse> getUserBookings(Long userId, Pageable pageable) {
        return bookingRepository.findByUserId(userId, pageable)
            .map(entityMapper::toBookingResponse);
    }

    public Page<BookingResponse> getHostBookings(Long hostId, Pageable pageable) {
        return bookingRepository.findByPropertyHostId(hostId, pageable)
            .map(entityMapper::toBookingResponse);
    }

    public Page<BookingResponse> getAllBookings(Pageable pageable) {
        return bookingRepository.findAll(pageable).map(entityMapper::toBookingResponse);
    }

    public BookingResponse getBookingById(Long bookingId, Long userId, String role) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));

        // Authorization check
        boolean isAdmin = "ROLE_ADMIN".equals(role);
        boolean isOwner = booking.getUser().getId().equals(userId);
        boolean isHost = booking.getProperty().getHost().getId().equals(userId);

        if (!isAdmin && !isOwner && !isHost) {
            throw new ForbiddenException("Access denied");
        }

        return entityMapper.toBookingResponse(booking);
    }

    public BookingResponse approveBooking(Long bookingId, Long hostId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));

        if (!booking.getProperty().getHost().getId().equals(hostId)) {
            throw new ForbiddenException("Access denied");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Only pending bookings can be approved");
        }

        // Check for conflicts that may have arisen
        boolean hasConflict = bookingRepository.hasOverlappingBookings(
            booking.getProperty().getId(), booking.getCheckInDate(), booking.getCheckOutDate(), bookingId
        );
        if (hasConflict) {
            throw new BadRequestException("Cannot confirm booking: dates are now conflicting with another booking.");
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        notificationService.createNotification(booking.getUser(), "Booking Approved!",
            "Your booking for " + booking.getProperty().getTitle() + " has been approved!",
            NotificationType.BOOKING_CONFIRMED, booking.getId(), "BOOKING");
        emailService.sendBookingConfirmationEmail(booking.getUser(), booking);

        return entityMapper.toBookingResponse(booking);
    }

    public BookingResponse rejectBooking(Long bookingId, Long hostId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));

        if (!booking.getProperty().getHost().getId().equals(hostId)) {
            throw new ForbiddenException("Access denied");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Only pending bookings can be rejected");
        }

        booking.setStatus(BookingStatus.REJECTED);
        booking.setRejectionReason(reason);
        bookingRepository.save(booking);

        notificationService.createNotification(booking.getUser(), "Booking Rejected",
            "Your booking for " + booking.getProperty().getTitle() + " has been declined.",
            NotificationType.BOOKING_REJECTED, booking.getId(), "BOOKING");
        emailService.sendBookingRejectionEmail(booking.getUser(), booking.getProperty().getTitle(), reason);

        return entityMapper.toBookingResponse(booking);
    }

    public BookingResponse cancelBooking(Long bookingId, Long userId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));

        if (!booking.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You can only cancel your own bookings");
        }
        if (booking.getStatus() != BookingStatus.PENDING && booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new BadRequestException("This booking cannot be cancelled");
        }
        if (booking.getCheckInDate().isBefore(LocalDate.now().plusDays(1))) {
            throw new BadRequestException("Cannot cancel booking within 24 hours of check-in");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancellationReason(reason);
        bookingRepository.save(booking);

        notificationService.createNotification(booking.getProperty().getHost(), "Booking Cancelled",
            booking.getUser().getFullName() + " cancelled their booking for " + booking.getProperty().getTitle(),
            NotificationType.BOOKING_CANCELLED, booking.getId(), "BOOKING");
        notificationService.createNotification(booking.getUser(), "Booking Cancelled",
            "Your booking for " + booking.getProperty().getTitle() + " has been cancelled.",
            NotificationType.BOOKING_CANCELLED, booking.getId(), "BOOKING");

        return entityMapper.toBookingResponse(booking);
    }

    // Auto-complete bookings whose checkout date has passed
    @Scheduled(cron = "0 0 1 * * *") // Run at 1 AM daily
    public void autoCompleteBookings() {
        List<Booking> bookingsToComplete = bookingRepository.findBookingsToComplete(LocalDate.now());
        for (Booking booking : bookingsToComplete) {
            booking.setStatus(BookingStatus.COMPLETED);
            bookingRepository.save(booking);

            notificationService.createNotification(booking.getUser(), "Booking Completed",
                "Your stay at " + booking.getProperty().getTitle() + " is complete. Leave a review!",
                NotificationType.BOOKING_COMPLETED, booking.getId(), "BOOKING");
        }
    }
}
