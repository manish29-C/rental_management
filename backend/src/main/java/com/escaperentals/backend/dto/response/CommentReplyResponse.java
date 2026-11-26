package com.escaperentals.backend.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class CommentReplyResponse {
    private Long id;
    private UserResponse user;
    private Long commentId;
    private String content;
    private Boolean isVisible;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
