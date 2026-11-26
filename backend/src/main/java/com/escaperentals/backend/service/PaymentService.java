package com.escaperentals.backend.service;

import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.PaymentResponse;
import com.escaperentals.backend.entity.*;
import com.escaperentals.backend.enums.BookingStatus;
import com.escaperentals.backend.enums.NotificationType;
import com.escaperentals.backend.enums.PaymentStatus;
import com.escaperentals.backend.exception.BadRequestException;
import com.escaperentals.backend.exception.ResourceNotFoundException;
import com.escaperentals.backend.repository.*;
import com.escaperentals.backend.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import org.json.JSONObject;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;
    private final EntityMapper entityMapper;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    public Map<String, Object> createPaymentOrder(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));

        if (!booking.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied");
        }
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new BadRequestException("Payment can only be made for confirmed bookings");
        }

        // Check if payment already exists and is successful
        paymentRepository.findByBookingId(bookingId).ifPresent(p -> {
            if (p.getStatus() == PaymentStatus.SUCCESS) {
                throw new BadRequestException("Payment already completed for this booking");
            }
        });

        try {
            RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            JSONObject orderRequest = new JSONObject();
            // Convert to paise (Razorpay uses smallest currency unit)
            long amountInPaise = booking.getTotalAmount().multiply(BigDecimal.valueOf(100)).longValue();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "booking_" + bookingId);

            Order razorpayOrder = razorpayClient.orders.create(orderRequest);
            String razorpayOrderId = razorpayOrder.get("id");

            // Save or update payment record
            Payment payment = paymentRepository.findByBookingId(bookingId).orElse(
                Payment.builder()
                    .booking(booking)
                    .user(booking.getUser())
                    .amount(booking.getTotalAmount())
                    .currency("INR")
                    .status(PaymentStatus.PENDING)
                    .build()
            );
            payment.setRazorpayOrderId(razorpayOrderId);
            paymentRepository.save(payment);

            Map<String, Object> response = new HashMap<>();
            response.put("orderId", razorpayOrderId);
            response.put("amount", amountInPaise);
            response.put("currency", "INR");
            response.put("keyId", razorpayKeyId);
            response.put("bookingId", bookingId);

            return response;

        } catch (RazorpayException e) {
            log.error("Failed to create Razorpay order", e);
            throw new BadRequestException("Failed to initiate payment. Please try again.");
        }
    }

    public PaymentResponse verifyPayment(String razorpayOrderId, String razorpayPaymentId,
                                          String razorpaySignature, Long userId) {
        Payment payment = paymentRepository.findByRazorpayOrderId(razorpayOrderId)
            .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        if (!payment.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied");
        }

        // Verify signature on the SERVER SIDE - never trust frontend
        boolean isValid = verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);

        if (!isValid) {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason("Payment signature verification failed");
            paymentRepository.save(payment);
            throw new BadRequestException("Payment verification failed. Invalid signature.");
        }

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setRazorpayPaymentId(razorpayPaymentId);
        payment.setRazorpaySignature(razorpaySignature);
        paymentRepository.save(payment);

        // Notifications
        notificationService.createNotification(payment.getUser(), "Payment Successful!",
            "Your payment of ₹" + payment.getAmount() + " has been processed successfully.",
            NotificationType.PAYMENT_SUCCESS, payment.getId(), "PAYMENT");
        emailService.sendPaymentConfirmationEmail(payment.getUser(), payment.getAmount().toString());

        return entityMapper.toPaymentResponse(payment);
    }

    private boolean verifyRazorpaySignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(
                razorpayKeySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] hash = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));

            StringBuilder sb = new StringBuilder();
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }
            String expectedSignature = sb.toString();
            return expectedSignature.equals(signature);
        } catch (Exception e) {
            log.error("Error verifying Razorpay signature", e);
            return false;
        }
    }

    public Page<PaymentResponse> getUserPayments(Long userId, Pageable pageable) {
        return paymentRepository.findByUserId(userId, pageable)
            .map(entityMapper::toPaymentResponse);
    }
}
