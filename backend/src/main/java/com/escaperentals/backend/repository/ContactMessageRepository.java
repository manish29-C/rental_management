package com.escaperentals.backend.repository;

import com.escaperentals.backend.entity.ContactMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
    Page<ContactMessage> findByIsRead(Boolean isRead, Pageable pageable);
    long countByIsRead(Boolean isRead);
}
