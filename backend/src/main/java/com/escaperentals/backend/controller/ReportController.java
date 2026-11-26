package com.escaperentals.backend.controller;

import com.escaperentals.backend.dto.request.ReportRequest;
import com.escaperentals.backend.dto.response.ApiResponse;
import com.escaperentals.backend.dto.response.ReportResponse;
import com.escaperentals.backend.entity.User;
import com.escaperentals.backend.enums.ReportStatus;
import com.escaperentals.backend.repository.UserRepository;
import com.escaperentals.backend.service.ReportService;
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
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;

    private User getCurrentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName()).orElseThrow();
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ReportResponse>> createReport(
            @RequestBody ReportRequest request, Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Report submitted", reportService.createReport(request, user.getId())));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<ReportResponse>>> getAllReports(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        ReportStatus statusEnum = status != null ? ReportStatus.valueOf(status.toUpperCase()) : null;
        return ResponseEntity.ok(ApiResponse.success("Reports retrieved",
            reportService.getAllReports(statusEnum, PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @PutMapping("/{id}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ReportResponse>> resolveReport(
            @PathVariable Long id, @RequestBody Map<String, String> body, Authentication auth) {
        User admin = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Report resolved",
            reportService.resolveReport(id, body.get("note"), body.get("action"), admin.getId())));
    }

    @PutMapping("/{id}/dismiss")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ReportResponse>> dismissReport(
            @PathVariable Long id, @RequestBody Map<String, String> body, Authentication auth) {
        User admin = getCurrentUser(auth);
        return ResponseEntity.ok(ApiResponse.success("Report dismissed",
            reportService.dismissReport(id, body.get("note"), admin.getId())));
    }
}
