package com.escaperentals.backend.dto.response;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class DashboardStatsResponse {
    private Long totalUsers;
    private Long totalHosts;
    private Long totalProperties;
    private Long totalBookings;
    private Long pendingBookings;
    private Long confirmedBookings;
    private Long completedBookings;
    private Long totalPayments;
    private BigDecimal totalRevenue;
    private Long pendingProperties;
    private Long approvedProperties;
    private Long pendingReports;
    private Long totalReviews;
}
