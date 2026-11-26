package com.escaperentals.backend.controller;

import com.escaperentals.backend.dto.request.ChangePasswordRequest;
import com.escaperentals.backend.dto.request.UpdateProfileRequest;
import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.DashboardStatsResponse;
import com.escaperentals.backend.dto.response.UserResponse;
import com.escaperentals.backend.entity.User;
import com.escaperentals.backend.enums.Role;
import com.escaperentals.backend.repository.UserRepository;
import com.escaperentals.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;

    // Helper to get current user
    private User getCurrentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getMyProfile(Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Profile retrieved", userService.getUserById(user.getId())));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request, Authentication auth) throws IOException {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Profile updated", userService.updateProfile(user.getId(), request)));
    }

    @PostMapping("/me/profile-image")
    public ResponseEntity<ApiResponse<UserResponse>> uploadProfileImage(
            @RequestParam("file") MultipartFile file, Authentication auth) throws IOException {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Profile image updated", userService.uploadProfileImage(user.getId(), file)));
    }

    @PostMapping("/me/change-password")
    public ResponseEntity<ApiResponse<String>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request, Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(userService.changePassword(user.getId(), request.getCurrentPassword(), request.getNewPassword()));
    }

    @PutMapping("/me/booking-confirmation-type")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<String>> updateBookingConfirmationType(
            @RequestBody Map<String, String> body, Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(userService.updateBookingConfirmationType(user.getId(), body.get("type")));
    }

    // Admin endpoints
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<UserResponse>>> getAllUsers(
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Role roleEnum = role != null ? Role.valueOf("ROLE_" + role.toUpperCase()) : null;
        Page<UserResponse> users = userService.getAllUsers(roleEnum, PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success("Users retrieved", users));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("User retrieved", userService.getUserById(id)));
    }

    @PutMapping("/{id}/toggle-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> toggleUserStatus(@PathVariable Long id, Authentication auth) {
        User admin = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("User status updated", userService.toggleUserStatus(id, admin.getId())));
    }

    @GetMapping("/admin/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getAdminStats() {
        return ResponseEntity.ok(ApiResponse.success("Stats retrieved", userService.getAdminStats()));
    }
}
