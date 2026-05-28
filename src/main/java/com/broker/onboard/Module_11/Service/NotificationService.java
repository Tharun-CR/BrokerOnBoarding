package com.broker.onboard.Module_11.Service;

import com.broker.onboard.Module_11.Entity.Notification;
import com.broker.onboard.Module_11.Enums.NotificationEnums.*;
import com.broker.onboard.Module_11.Repository.NotificationRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

@Slf4j
@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    /**
     * Creates a new notification.
     * Accessible by all other modules for alerts like AML escalations,
     * approvals, KYC pendencies, etc.
     *
     * Runs in a NEW transaction so a notification-write failure can never
     * taint the calling workflow's transaction (which would otherwise be
     * marked rollback-only and poison the Hibernate session for the rest
     * of the request).
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Notification createNotification(int userID, String message, NotificationCategory category) {
        Notification notification = new Notification();
        notification.setUserID(userID);
        notification.setMessage(message);
        notification.setCategory(category);
        notification.setStatus(NotificationStatus.UNREAD);
        notification.setCreatedDate(new Date());

        Notification saved = notificationRepository.save(notification);
        log.info("Notification#{} created for userID={} category={}",
                saved.getNotificationID(), userID, category);
        return saved;
    }

    public List<Notification> getUserNotifications(int userID) {
        return notificationRepository.findByUserIDAndStatus(userID, NotificationStatus.UNREAD);
    }

    @Transactional
    public Notification markAsRead(int notificationID) {
        Notification notification = notificationRepository.findById(notificationID)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Notification not found: " + notificationID));
        notification.setStatus(NotificationStatus.READ);
        return notificationRepository.save(notification);
    }

    @Transactional
    public int markAllReadForUser(int userID) {
        List<Notification> unread =
                notificationRepository.findByUserIDAndStatus(userID, NotificationStatus.UNREAD);
        unread.forEach(n -> n.setStatus(NotificationStatus.READ));
        notificationRepository.saveAll(unread);
        return unread.size();
    }
}