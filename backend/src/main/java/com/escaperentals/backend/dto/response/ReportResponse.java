package com.escaperentals.backend.dto.response;

import com.escaperentals.backend.enums.ReportStatus;
import com.escaperentals.backend.enums.ReportType;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class ReportResponse {
    private Long id;
    private UserResponse reporter;
    private ReportType reportType;
    private Long reportedPropertyId;
    private Long reportedUserId;
    private Long reportedReviewId;
    private Long reportedCommentId;
    private String reason;
    private String description;
    private ReportStatus status;
    private String adminNote;
    private String adminAction;
    private LocalDateTime resolvedAt;
    private LocalDateTime createdAt;
}
