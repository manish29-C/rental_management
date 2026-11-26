package com.escaperentals.backend.controller;

import com.escaperentals.backend.dto.request.BookingRequest;
import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.BookingResponse;
import com.escaperentals.backend.entity.User;
import com.escaperentals.backend.repository.UserRepository;
import com.escaperentals.backend.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;
    private final UserRepository userRepository;

    private User getCurrentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(
            @Valid @RequestBody BookingRequest request, Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Booking created", bookingService.createBooking(request, user.getId())));
    }

    @GetMapping("/my-bookings")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<Page<BookingResponse>>> getMyBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Bookings retrieved",
            bookingService.getUserBookings(user.getId(), PageRequest.of(page, size, Sort.by("createdAt").descending()))
        ));
    }

    @GetMapping("/host/bookings")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<Page<BookingResponse>>> getHostBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication auth) {
        User host = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Bookings retrieved",
            bookingService.getHostBookings(host.getId(), PageRequest.of(page, size, Sort.by("createdAt").descending()))
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getBookingById(
            @PathVariable Long id, Authentication auth) {
        User user = getCurrentUser(auth);
        String role = user.getRole().name();
        return ResponseEntity.ok(ApiResponse.success("Booking retrieved",
            bookingService.getBookingById(id, user.getId(), role)));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<BookingResponse>> approveBooking(
            @PathVariable Long id, Authentication auth) {
        User host = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Booking approved", bookingService.approveBooking(id, host.getId())));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<BookingResponse>> rejectBooking(
            @PathVariable Long id, @RequestBody Map<String, String> body, Authentication auth) {
        User host = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Booking rejected",
            bookingService.rejectBooking(id, host.getId(), body.get("reason"))));
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(
            @PathVariable Long id, @RequestBody(required = false) Map<String, String> body, Authentication auth) {
        User user = getCurrentUser(auth);
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled",
            bookingService.cancelBooking(id, user.getId(), reason)));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<BookingResponse>>> getAllBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Bookings retrieved",
            bookingService.getAllBookings(PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }
}
