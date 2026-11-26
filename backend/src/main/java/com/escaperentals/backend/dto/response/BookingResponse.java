package com.escaperentals.backend.dto.response;

import com.escaperentals.backend.enums.BookingStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class BookingResponse {
    private Long id;
    private UserResponse user;
    private PropertyResponse property;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private Integer totalNights;
    private BigDecimal pricePerNight;
    private BigDecimal totalAmount;
    private BookingStatus status;
    private Integer guestCount;
    private String specialRequests;
    private String rejectionReason;
    private String cancellationReason;
    private PaymentResponse payment;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
