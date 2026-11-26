package com.escaperentals.backend.service;

import com.escaperentals.backend.dto.request.ReviewRequest;
import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.ReviewResponse;
import com.escaperentals.backend.entity.*;
import com.escaperentals.backend.enums.BookingStatus;
import com.escaperentals.backend.enums.NotificationType;
import com.escaperentals.backend.exception.BadRequestException;
import com.escaperentals.backend.exception.ForbiddenException;
import com.escaperentals.backend.exception.ResourceNotFoundException;
import com.escaperentals.backend.repository.*;
import com.escaperentals.backend.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;
    private final CommentReplyRepository commentReplyRepository;
    private final NotificationService notificationService;
    private final EntityMapper entityMapper;

    public ReviewResponse createReview(ReviewRequest request, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Booking booking = bookingRepository.findById(request.getBookingId())
            .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", request.getBookingId()));

        // Validate booking ownership and status
        if (!booking.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You can only review your own bookings");
        }
        if (booking.getStatus() != BookingStatus.COMPLETED) {
            throw new BadRequestException("You can only review completed bookings");
        }
        if (reviewRepository.existsByBookingId(booking.getId())) {
            throw new BadRequestException("You have already reviewed this booking");
        }

        Review review = Review.builder()
            .user(user)
            .property(booking.getProperty())
            .booking(booking)
            .rating(request.getRating())
            .comment(request.getComment())
            .isVisible(true)
            .build();

        Review savedReview = reviewRepository.save(review);

        // Notify host
        notificationService.createNotification(
            booking.getProperty().getHost(),
            "New Review Received",
            user.getFullName() + " left a " + request.getRating() + "-star review on " + booking.getProperty().getTitle(),
            NotificationType.REVIEW_ADDED, savedReview.getId(), "REVIEW"
        );

        return entityMapper.toReviewResponse(savedReview);
    }

    public Page<ReviewResponse> getPropertyReviews(Long propertyId, Pageable pageable) {
        return reviewRepository.findByPropertyIdAndIsVisible(propertyId, true, pageable)
            .map(entityMapper::toReviewResponse);
    }

    public Page<ReviewResponse> getUserReviews(Long userId, Pageable pageable) {
        return reviewRepository.findByUserId(userId, pageable)
            .map(entityMapper::toReviewResponse);
    }

    public ReviewResponse addHostReply(Long reviewId, String reply, Long hostId) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));

        if (!review.getProperty().getHost().getId().equals(hostId)) {
            throw new ForbiddenException("You can only reply to reviews on your properties");
        }

        review.setHostReply(reply);
        review.setHostReplyAt(LocalDateTime.now());
        reviewRepository.save(review);

        notificationService.createNotification(
            review.getUser(),
            "Host Replied to Your Review",
            review.getProperty().getHost().getFullName() + " replied to your review.",
            NotificationType.REVIEW_ADDED, review.getId(), "REVIEW"
        );

        return entityMapper.toReviewResponse(review);
    }

    public ApiResponse<String> moderateReview(Long reviewId, Boolean visible, String note) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));
        review.setIsVisible(visible);
        review.setModerationNote(note);
        reviewRepository.save(review);
        return ApiResponse.success("Review moderation status updated");
    }

    public Object addComment(Long reviewId, String content, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));

        Comment comment = Comment.builder()
            .user(user).review(review).content(content).isVisible(true).build();
        Comment saved = commentRepository.save(comment);

        notificationService.createNotification(
            review.getUser(), "New Comment on Your Review",
            user.getFullName() + " commented on your review.",
            NotificationType.COMMENT_ADDED, saved.getId(), "COMMENT"
        );

        return entityMapper.toCommentResponse(saved);
    }

    public Object addCommentReply(Long commentId, String content, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", commentId));

        CommentReply reply = CommentReply.builder()
            .user(user).comment(comment).content(content).isVisible(true).build();
        CommentReply saved = commentReplyRepository.save(reply);

        notificationService.createNotification(
            comment.getUser(), "New Reply to Your Comment",
            user.getFullName() + " replied to your comment.",
            NotificationType.COMMENT_REPLY, saved.getId(), "REPLY"
        );

        return entityMapper.toCommentReplyResponse(saved);
    }
}
