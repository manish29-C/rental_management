package com.escaperentals.backend.util;

import com.escaperentals.backend.entity.*;
import com.escaperentals.backend.dto.response.*;
import com.escaperentals.backend.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class EntityMapper {

    private final ReviewRepository reviewRepository;

    public UserResponse toUserResponse(User user) {
        if (user == null) return null;
        return UserResponse.builder()
            .id(user.getId())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .email(user.getEmail())
            .phone(user.getPhone())
            .profileImage(user.getProfileImage())
            .role(user.getRole())
            .isVerified(user.getIsVerified())
            .isActive(user.getIsActive())
            .businessName(user.getBusinessName())
            .businessDescription(user.getBusinessDescription())
            .createdAt(user.getCreatedAt())
            .build();
    }

    public CategoryResponse toCategoryResponse(Category category) {
        if (category == null) return null;
        return CategoryResponse.builder()
            .id(category.getId())
            .name(category.getName())
            .description(category.getDescription())
            .icon(category.getIcon())
            .createdAt(category.getCreatedAt())
            .build();
    }

    public AmenityResponse toAmenityResponse(Amenity amenity) {
        if (amenity == null) return null;
        return AmenityResponse.builder()
            .id(amenity.getId())
            .name(amenity.getName())
            .icon(amenity.getIcon())
            .createdAt(amenity.getCreatedAt())
            .build();
    }

    public PropertyImageResponse toPropertyImageResponse(PropertyImage image) {
        if (image == null) return null;
        return PropertyImageResponse.builder()
            .id(image.getId())
            .imageUrl(image.getImageUrl())
            .isPrimary(image.getIsPrimary())
            .createdAt(image.getCreatedAt())
            .build();
    }

    public PropertyResponse toPropertyResponse(Property property) {
        if (property == null) return null;
        Double avgRating = reviewRepository.getAverageRatingByPropertyId(property.getId());
        long reviewCount = reviewRepository.countByPropertyId(property.getId());

        return PropertyResponse.builder()
            .id(property.getId())
            .title(property.getTitle())
            .description(property.getDescription())
            .address(property.getAddress())
            .city(property.getCity())
            .state(property.getState())
            .country(property.getCountry())
            .zipCode(property.getZipCode())
            .latitude(property.getLatitude())
            .longitude(property.getLongitude())
            .pricePerNight(property.getPricePerNight())
            .maxGuests(property.getMaxGuests())
            .bedrooms(property.getBedrooms())
            .bathrooms(property.getBathrooms())
            .beds(property.getBeds())
            .status(property.getStatus())
            .isAvailable(property.getIsAvailable())
            .category(toCategoryResponse(property.getCategory()))
            .amenities(property.getAmenities() != null ? 
                property.getAmenities().stream().map(this::toAmenityResponse).collect(Collectors.toList()) : 
                Collections.emptyList())
            .images(property.getImages() != null ? 
                property.getImages().stream().map(this::toPropertyImageResponse).collect(Collectors.toList()) : 
                Collections.emptyList())
            .host(toUserResponse(property.getHost()))
            .averageRating(avgRating)
            .reviewCount(reviewCount)
            .adminNote(property.getAdminNote())
            .createdAt(property.getCreatedAt())
            .updatedAt(property.getUpdatedAt())
            .build();
    }

    public PaymentResponse toPaymentResponse(Payment payment) {
        if (payment == null) return null;
        return PaymentResponse.builder()
            .id(payment.getId())
            .bookingId(payment.getBooking().getId())
            .amount(payment.getAmount())
            .currency(payment.getCurrency())
            .status(payment.getStatus())
            .razorpayOrderId(payment.getRazorpayOrderId())
            .razorpayPaymentId(payment.getRazorpayPaymentId())
            .failureReason(payment.getFailureReason())
            .createdAt(payment.getCreatedAt())
            .updatedAt(payment.getUpdatedAt())
            .build();
    }

    public BookingResponse toBookingResponse(Booking booking) {
        if (booking == null) return null;
        return BookingResponse.builder()
            .id(booking.getId())
            .user(toUserResponse(booking.getUser()))
            .property(toPropertyResponse(booking.getProperty()))
            .checkInDate(booking.getCheckInDate())
            .checkOutDate(booking.getCheckOutDate())
            .totalNights(booking.getTotalNights())
            .pricePerNight(booking.getPricePerNight())
            .totalAmount(booking.getTotalAmount())
            .status(booking.getStatus())
            .guestCount(booking.getGuestCount())
            .specialRequests(booking.getSpecialRequests())
            .rejectionReason(booking.getRejectionReason())
            .cancellationReason(booking.getCancellationReason())
            .payment(toPaymentResponse(booking.getPayment()))
            .createdAt(booking.getCreatedAt())
            .updatedAt(booking.getUpdatedAt())
            .build();
    }

    public ReviewResponse toReviewResponse(Review review) {
        if (review == null) return null;
        return ReviewResponse.builder()
            .id(review.getId())
            .user(toUserResponse(review.getUser()))
            .propertyId(review.getProperty().getId())
            .bookingId(review.getBooking().getId())
            .rating(review.getRating())
            .comment(review.getComment())
            .hostReply(review.getHostReply())
            .hostReplyAt(review.getHostReplyAt())
            .isVisible(review.getIsVisible())
            .comments(review.getComments() != null ?
                review.getComments().stream()
                    .filter(c -> c.getIsVisible())
                    .map(this::toCommentResponse)
                    .collect(Collectors.toList()) :
                Collections.emptyList())
            .createdAt(review.getCreatedAt())
            .updatedAt(review.getUpdatedAt())
            .build();
    }

    public CommentResponse toCommentResponse(Comment comment) {
        if (comment == null) return null;
        return CommentResponse.builder()
            .id(comment.getId())
            .user(toUserResponse(comment.getUser()))
            .reviewId(comment.getReview() != null ? comment.getReview().getId() : null)
            .content(comment.getContent())
            .isVisible(comment.getIsVisible())
            .replies(comment.getReplies() != null ?
                comment.getReplies().stream()
                    .filter(r -> r.getIsVisible())
                    .map(this::toCommentReplyResponse)
                    .collect(Collectors.toList()) :
                Collections.emptyList())
            .createdAt(comment.getCreatedAt())
            .updatedAt(comment.getUpdatedAt())
            .build();
    }

    public CommentReplyResponse toCommentReplyResponse(CommentReply reply) {
        if (reply == null) return null;
        return CommentReplyResponse.builder()
            .id(reply.getId())
            .user(toUserResponse(reply.getUser()))
            .commentId(reply.getComment().getId())
            .content(reply.getContent())
            .isVisible(reply.getIsVisible())
            .createdAt(reply.getCreatedAt())
            .updatedAt(reply.getUpdatedAt())
            .build();
    }

    public NotificationResponse toNotificationResponse(Notification notification) {
        if (notification == null) return null;
        return NotificationResponse.builder()
            .id(notification.getId())
            .title(notification.getTitle())
            .message(notification.getMessage())
            .type(notification.getType())
            .isRead(notification.getIsRead())
            .referenceId(notification.getReferenceId())
            .referenceType(notification.getReferenceType())
            .createdAt(notification.getCreatedAt())
            .build();
    }

    public ReportResponse toReportResponse(Report report) {
        if (report == null) return null;
        return ReportResponse.builder()
            .id(report.getId())
            .reporter(toUserResponse(report.getReporter()))
            .reportType(report.getReportType())
            .reportedPropertyId(report.getReportedPropertyId())
            .reportedUserId(report.getReportedUserId())
            .reportedReviewId(report.getReportedReviewId())
            .reportedCommentId(report.getReportedCommentId())
            .reason(report.getReason())
            .description(report.getDescription())
            .status(report.getStatus())
            .adminNote(report.getAdminNote())
            .adminAction(report.getAdminAction())
            .resolvedAt(report.getResolvedAt())
            .createdAt(report.getCreatedAt())
            .build();
    }
}
