package com.escaperentals.backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ReviewResponse {
    private Long id;
    private UserResponse user;
    private Long propertyId;
    private Long bookingId;
    private Integer rating;
    private String comment;
    private String hostReply;
    private LocalDateTime hostReplyAt;
    private Boolean isVisible;
    private List<CommentResponse> comments;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
