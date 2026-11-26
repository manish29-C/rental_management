package com.escaperentals.backend.service;

import com.escaperentals.backend.dto.request.*;
import com.escaperentals.backend.dto.response.*;
import com.escaperentals.backend.entity.*;
import com.escaperentals.backend.enums.NotificationType;
import com.escaperentals.backend.enums.Role;
import com.escaperentals.backend.exception.BadRequestException;
import com.escaperentals.backend.exception.ResourceNotFoundException;
import com.escaperentals.backend.repository.*;
import com.escaperentals.backend.security.JwtTokenProvider;
import com.escaperentals.backend.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final UserRepository userRepository;
    private final OtpVerificationRepository otpVerificationRepository;
    private final PasswordResetRepository passwordResetRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final EmailService emailService;
    private final NotificationService notificationService;
    private final EntityMapper entityMapper;

    public ApiResponse<String> register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered. Please use a different email.");
        }

        Role role = Role.ROLE_USER;
        if ("HOST".equalsIgnoreCase(request.getRole())) {
            role = Role.ROLE_HOST;
        }

        User user = User.builder()
            .firstName(request.getFirstName())
            .lastName(request.getLastName())
            .email(request.getEmail())
            .password(passwordEncoder.encode(request.getPassword()))
            .phone(request.getPhone())
            .role(role)
            .isVerified(false)
            .isActive(true)
            .build();

        userRepository.save(user);

        // Generate and send OTP
        sendEmailOtp(request.getEmail());

        return ApiResponse.success("Registration successful. Please check your email for OTP verification.");
    }

    public ApiResponse<AuthResponse> login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getIsVerified()) {
            throw new BadRequestException("Please verify your email before logging in.");
        }

        String token = jwtTokenProvider.generateToken(authentication);

        AuthResponse authResponse = AuthResponse.builder()
            .token(token)
            .tokenType("Bearer")
            .userId(user.getId())
            .email(user.getEmail())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .role(user.getRole())
            .isVerified(user.getIsVerified())
            .profileImage(user.getProfileImage())
            .build();

        return ApiResponse.success("Login successful", authResponse);
    }

    public ApiResponse<String> verifyOtp(String email, String otp) {
        OtpVerification otpVerification = otpVerificationRepository.findByEmail(email)
            .orElseThrow(() -> new BadRequestException("OTP not found. Please request a new one."));

        if (otpVerification.getIsUsed()) {
            throw new BadRequestException("OTP has already been used. Please request a new one.");
        }

        if (otpVerification.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP has expired. Please request a new one.");
        }

        if (!otpVerification.getOtp().equals(otp)) {
            throw new BadRequestException("Invalid OTP. Please try again.");
        }

        otpVerification.setIsUsed(true);
        otpVerificationRepository.save(otpVerification);

        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setIsVerified(true);
        userRepository.save(user);

        // Send welcome notification
        notificationService.createNotification(
            user,
            "Welcome to Escape Rentals!",
            "Your account has been successfully verified. Welcome aboard!",
            NotificationType.GENERAL,
            null, null
        );

        return ApiResponse.success("Email verified successfully. You can now log in.");
    }

    public ApiResponse<String> resendOtp(String email) {
        if (!userRepository.existsByEmail(email)) {
            throw new BadRequestException("No account found with this email.");
        }
        sendEmailOtp(email);
        return ApiResponse.success("New OTP sent to your email.");
    }

    public ApiResponse<String> forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("No account found with this email."));

        // Generate reset token
        String token = generateSecureToken();

        // Invalidate existing unused tokens
        passwordResetRepository.findByEmailAndIsUsed(email, false).ifPresent(pr -> {
            pr.setIsUsed(true);
            passwordResetRepository.save(pr);
        });

        PasswordReset passwordReset = PasswordReset.builder()
            .email(email)
            .token(token)
            .expiresAt(LocalDateTime.now().plusMinutes(30))
            .isUsed(false)
            .build();
        passwordResetRepository.save(passwordReset);

        emailService.sendPasswordResetEmail(user, token);

        return ApiResponse.success("Password reset link sent to your email.");
    }

    public ApiResponse<String> resetPassword(String token, String newPassword) {
        PasswordReset passwordReset = passwordResetRepository.findByToken(token)
            .orElseThrow(() -> new BadRequestException("Invalid or expired reset token."));

        if (passwordReset.getIsUsed()) {
            throw new BadRequestException("This reset link has already been used.");
        }

        if (passwordReset.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset link has expired. Please request a new one.");
        }

        User user = userRepository.findByEmail(passwordReset.getEmail())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        passwordReset.setIsUsed(true);
        passwordResetRepository.save(passwordReset);

        return ApiResponse.success("Password reset successfully. You can now log in with your new password.");
    }

    private void sendEmailOtp(String email) {
        // Generate 6-digit OTP
        String otp = String.format("%06d", new Random().nextInt(1000000));

        OtpVerification otpVerification = otpVerificationRepository.findByEmail(email)
            .orElseGet(() -> OtpVerification.builder().email(email).build());
        otpVerification.setOtp(otp);
        otpVerification.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        otpVerification.setIsUsed(false);
        otpVerificationRepository.save(otpVerification);

        emailService.sendOtpEmail(email, otp);
    }

    private String generateSecureToken() {
        return java.util.UUID.randomUUID().toString().replace("-", "");
    }
}
