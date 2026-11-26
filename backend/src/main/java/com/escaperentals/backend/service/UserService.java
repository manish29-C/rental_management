package com.escaperentals.backend.service;

import com.escaperentals.backend.dto.request.UpdateProfileRequest;
import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.DashboardStatsResponse;
import com.escaperentals.backend.dto.response.UserResponse;
import com.escaperentals.backend.entity.User;
import com.escaperentals.backend.enums.BookingStatus;
import com.escaperentals.backend.enums.NotificationType;
import com.escaperentals.backend.enums.PaymentStatus;
import com.escaperentals.backend.enums.PropertyStatus;
import com.escaperentals.backend.enums.ReportStatus;
import com.escaperentals.backend.enums.Role;
import com.escaperentals.backend.exception.BadRequestException;
import com.escaperentals.backend.exception.ResourceNotFoundException;
import com.escaperentals.backend.repository.*;
import com.escaperentals.backend.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;
    private final PaymentRepository paymentRepository;
    private final ReportRepository reportRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;
    private final CloudinaryService cloudinaryService;
    private final NotificationService notificationService;
    private final EntityMapper entityMapper;

    public UserResponse getUserById(Long userId) {
        return entityMapper.toUserResponse(userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId)));
    }

    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getBusinessName() != null) user.setBusinessName(request.getBusinessName());
        if (request.getBusinessDescription() != null) user.setBusinessDescription(request.getBusinessDescription());

        return entityMapper.toUserResponse(userRepository.save(user));
    }

    public UserResponse uploadProfileImage(Long userId, MultipartFile file) throws IOException {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Map<String, Object> uploadResult = cloudinaryService.uploadImage(file, "profiles");
        user.setProfileImage((String) uploadResult.get("url"));
        return entityMapper.toUserResponse(userRepository.save(user));
    }

    public ApiResponse<String> changePassword(Long userId, String currentPassword, String newPassword) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        return ApiResponse.success("Password changed successfully");
    }

    public Page<UserResponse> getAllUsers(Role role, Pageable pageable) {
        if (role != null) {
            return userRepository.findByRole(role, pageable).map(entityMapper::toUserResponse);
        }
        return userRepository.findAll(pageable).map(entityMapper::toUserResponse);
    }

    public UserResponse toggleUserStatus(Long userId, Long adminId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        user.setIsActive(!user.getIsActive());
        userRepository.save(user);

        String status = user.getIsActive() ? "activated" : "suspended";
        notificationService.createNotification(user,
            "Account " + (user.getIsActive() ? "Activated" : "Suspended"),
            "Your account has been " + status + " by an administrator.",
            user.getIsActive() ? NotificationType.ACCOUNT_ACTIVATED : NotificationType.ACCOUNT_SUSPENDED,
            null, null
        );

        return entityMapper.toUserResponse(user);
    }

    public DashboardStatsResponse getAdminStats() {
        return DashboardStatsResponse.builder()
            .totalUsers(userRepository.countByRole(Role.ROLE_USER))
            .totalHosts(userRepository.countByRole(Role.ROLE_HOST))
            .totalProperties(propertyRepository.count())
            .totalBookings(bookingRepository.count())
            .pendingBookings(bookingRepository.countByStatus(BookingStatus.PENDING))
            .confirmedBookings(bookingRepository.countByStatus(BookingStatus.CONFIRMED))
            .completedBookings(bookingRepository.countByStatus(BookingStatus.COMPLETED))
            .totalPayments(paymentRepository.countByStatus(PaymentStatus.SUCCESS))
            .totalRevenue(paymentRepository.getTotalRevenue())
            .pendingProperties(propertyRepository.countByStatus(PropertyStatus.PENDING_APPROVAL))
            .approvedProperties(propertyRepository.countByStatus(PropertyStatus.APPROVED))
            .pendingReports(reportRepository.countByStatus(ReportStatus.PENDING))
            .totalReviews(reviewRepository.count())
            .build();
    }

    public ApiResponse<String> updateBookingConfirmationType(Long hostId, String type) {
        User host = userRepository.findById(hostId)
            .orElseThrow(() -> new ResourceNotFoundException("Host", "id", hostId));

        try {
            User.BookingConfirmationType confirmationType = User.BookingConfirmationType.valueOf(type.toUpperCase());
            host.setBookingConfirmationType(confirmationType);
            userRepository.save(host);
            return ApiResponse.success("Booking confirmation type updated to " + type);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid confirmation type. Use AUTOMATIC or MANUAL");
        }
    }
}
