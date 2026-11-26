package com.escaperentals.backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class CommentResponse {
    private Long id;
    private UserResponse user;
    private Long reviewId;
    private String content;
    private Boolean isVisible;
    private List<CommentReplyResponse> replies;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
