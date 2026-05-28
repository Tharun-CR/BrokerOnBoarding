package com.broker.onboard.Module_11.Controller;

import com.broker.onboard.Module_11.Entity.Notification;
import com.broker.onboard.Module_11.Service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    /** Returns all UNREAD notifications for the user (newest first). */
    @GetMapping("/user/{userID}")
    public ResponseEntity<List<Notification>> getNotifications(@PathVariable int userID) {
        return ResponseEntity.ok(notificationService.getUserNotifications(userID));
    }

    /** Marks a single notification as READ. */
    @PatchMapping("/{notificationID}/read")
    public ResponseEntity<Notification> markRead(@PathVariable int notificationID) {
        return ResponseEntity.ok(notificationService.markAsRead(notificationID));
    }

    /** Marks every UNREAD notification for the user as READ. */
    @PatchMapping("/user/{userID}/read-all")
    public ResponseEntity<Map<String, Object>> markAllRead(@PathVariable int userID) {
        int count = notificationService.markAllReadForUser(userID);
        return ResponseEntity.ok(Map.of("markedRead", count));
    }
}