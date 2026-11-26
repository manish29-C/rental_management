package com.escaperentals.backend.service;

import com.escaperentals.backend.entity.Notification;
import com.escaperentals.backend.entity.User;
import com.escaperentals.backend.enums.NotificationType;
import com.escaperentals.backend.repository.NotificationRepository;
import com.escaperentals.backend.util.EntityMapper;
import com.escaperentals.backend.dto.response.NotificationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final EntityMapper entityMapper;

    public void createNotification(User user, String title, String message,
                                   NotificationType type, Long referenceId, String referenceType) {
        Notification notification = Notification.builder()
            .user(user)
            .title(title)
            .message(message)
            .type(type)
            .isRead(false)
            .referenceId(referenceId)
            .referenceType(referenceType)
            .build();
        notificationRepository.save(notification);
    }

    public Page<NotificationResponse> getUserNotifications(Long userId, Pageable pageable) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
            .map(entityMapper::toNotificationResponse);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsRead(userId, false);
    }

    public void markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new RuntimeException("Notification not found"));
        if (!notification.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }
        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsRead(userId);
    }
}
