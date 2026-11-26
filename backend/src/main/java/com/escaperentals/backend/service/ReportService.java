package com.escaperentals.backend.service;

import com.escaperentals.backend.dto.request.ReportRequest;
import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.ReportResponse;
import com.escaperentals.backend.entity.*;
import com.escaperentals.backend.enums.NotificationType;
import com.escaperentals.backend.enums.ReportStatus;
import com.escaperentals.backend.enums.ReportType;
import com.escaperentals.backend.exception.ResourceNotFoundException;
import com.escaperentals.backend.repository.*;
import com.escaperentals.backend.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class ReportService {

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final EntityMapper entityMapper;

    public ReportResponse createReport(ReportRequest request, Long reporterId) {
        User reporter = userRepository.findById(reporterId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", reporterId));

        ReportType reportType = ReportType.valueOf(request.getReportType().toUpperCase());

        Report report = Report.builder()
            .reporter(reporter)
            .reportType(reportType)
            .reportedPropertyId(request.getReportedPropertyId())
            .reportedUserId(request.getReportedUserId())
            .reportedReviewId(request.getReportedReviewId())
            .reportedCommentId(request.getReportedCommentId())
            .reason(request.getReason())
            .description(request.getDescription())
            .status(ReportStatus.PENDING)
            .build();

        Report savedReport = reportRepository.save(report);

        // Notify admins
        userRepository.findAll().stream()
            .filter(u -> u.getRole().name().equals("ROLE_ADMIN"))
            .forEach(admin -> notificationService.createNotification(
                admin, "New Report Submitted",
                reporter.getFullName() + " submitted a " + reportType + " report.",
                NotificationType.REPORT_SUBMITTED, savedReport.getId(), "REPORT"
            ));

        return entityMapper.toReportResponse(savedReport);
    }

    public Page<ReportResponse> getAllReports(ReportStatus status, Pageable pageable) {
        if (status != null) {
            return reportRepository.findByStatus(status, pageable).map(entityMapper::toReportResponse);
        }
        return reportRepository.findAll(pageable).map(entityMapper::toReportResponse);
    }

    public ReportResponse resolveReport(Long reportId, String adminNote, String adminAction, Long adminId) {
        Report report = reportRepository.findById(reportId)
            .orElseThrow(() -> new ResourceNotFoundException("Report", "id", reportId));
        User admin = userRepository.findById(adminId)
            .orElseThrow(() -> new ResourceNotFoundException("Admin", "id", adminId));

        report.setStatus(ReportStatus.RESOLVED);
        report.setAdminNote(adminNote);
        report.setAdminAction(adminAction);
        report.setResolvedBy(admin);
        report.setResolvedAt(LocalDateTime.now());
        reportRepository.save(report);

        notificationService.createNotification(
            report.getReporter(), "Report Resolved",
            "Your report has been reviewed and resolved.",
            NotificationType.REPORT_RESOLVED, report.getId(), "REPORT"
        );

        return entityMapper.toReportResponse(report);
    }

    public ReportResponse dismissReport(Long reportId, String adminNote, Long adminId) {
        Report report = reportRepository.findById(reportId)
            .orElseThrow(() -> new ResourceNotFoundException("Report", "id", reportId));
        User admin = userRepository.findById(adminId)
            .orElseThrow(() -> new ResourceNotFoundException("Admin", "id", adminId));

        report.setStatus(ReportStatus.DISMISSED);
        report.setAdminNote(adminNote);
        report.setResolvedBy(admin);
        report.setResolvedAt(LocalDateTime.now());
        reportRepository.save(report);

        return entityMapper.toReportResponse(report);
    }
}
