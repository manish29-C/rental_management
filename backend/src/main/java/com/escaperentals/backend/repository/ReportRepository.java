package com.escaperentals.backend.repository;

import com.escaperentals.backend.entity.Report;
import com.escaperentals.backend.enums.ReportStatus;
import com.escaperentals.backend.enums.ReportType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    Page<Report> findByStatus(ReportStatus status, Pageable pageable);
    Page<Report> findByReportType(ReportType reportType, Pageable pageable);
    Page<Report> findByReporterId(Long reporterId, Pageable pageable);
    long countByStatus(ReportStatus status);
}
