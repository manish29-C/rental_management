package com.escaperentals.backend.controller;

import com.escaperentals.backend.dto.request.ReviewRequest;
import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.ReviewResponse;
import com.escaperentals.backend.entity.User;
import com.escaperentals.backend.repository.UserRepository;
import com.escaperentals.backend.service.ReviewService;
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
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final UserRepository userRepository;

    private User getCurrentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    @GetMapping("/property/{propertyId}")
    public ResponseEntity<ApiResponse<Page<ReviewResponse>>> getPropertyReviews(
            @PathVariable Long propertyId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Reviews retrieved",
            reviewService.getPropertyReviews(propertyId, PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<ReviewResponse>> createReview(
            @Valid @RequestBody ReviewRequest request, Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Review submitted", reviewService.createReview(request, user.getId())));
    }

    @GetMapping("/my-reviews")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<Page<ReviewResponse>>> getMyReviews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Reviews retrieved",
            reviewService.getUserReviews(user.getId(), PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @PostMapping("/{id}/host-reply")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<ReviewResponse>> addHostReply(
            @PathVariable Long id, @RequestBody Map<String, String> body, Authentication auth) {
        User host = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Reply added",
            reviewService.addHostReply(id, body.get("reply"), host.getId())));
    }

    @PutMapping("/{id}/moderate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> moderateReview(
            @PathVariable Long id, @RequestBody Map<String, Object> body) {
        Boolean visible = (Boolean) body.get("visible");
        String note = (String) body.get("note");
        return ResponseEntity.ok(reviewService.moderateReview(id, visible, note));
    }

    // Comments
    @PostMapping("/{reviewId}/comments")
    public ResponseEntity<ApiResponse<Object>> addComment(
            @PathVariable Long reviewId, @RequestBody Map<String, String> body, Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Comment added",
            reviewService.addComment(reviewId, body.get("content"), user.getId())));
    }

    @PostMapping("/comments/{commentId}/replies")
    public ResponseEntity<ApiResponse<Object>> addCommentReply(
            @PathVariable Long commentId, @RequestBody Map<String, String> body, Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Reply added",
            reviewService.addCommentReply(commentId, body.get("content"), user.getId())));
    }
}
