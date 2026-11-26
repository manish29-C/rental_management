package com.escaperentals.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReportRequest {

    @NotNull(message = "Report type is required")
    private String reportType; // PROPERTY, USER, REVIEW, COMMENT

    private Long reportedPropertyId;
    private Long reportedUserId;
    private Long reportedReviewId;
    private Long reportedCommentId;

    @NotBlank(message = "Reason is required")
    private String reason;

    private String description;
}
