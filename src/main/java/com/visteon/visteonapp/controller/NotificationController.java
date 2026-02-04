package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.entities.Notification;
import com.visteon.visteonapp.services.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@CrossOrigin
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> getNotificationsForUser(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.getNotificationsForUser(userId));
    }

    @PostMapping("/mark-as-read/{notificationId}")
    public ResponseEntity<Void> markAsRead(@PathVariable Long notificationId) {
        notificationService.markAsRead(notificationId);
        return ResponseEntity.ok().build();
    }
    @GetMapping("/user/{userId}/unread-count")
    public ResponseEntity<Long> getUnreadNotificationCount(@PathVariable Long userId) {
        long count = notificationService.getUnreadCountForUser(userId);
        return ResponseEntity.ok(count);
    }

    @DeleteMapping("/{notificationId}/user/{userId}")
    public ResponseEntity<Void> deleteOne(@PathVariable Long notificationId,
                                          @PathVariable Long userId) {
        notificationService.deleteForUser(notificationId, userId);
        return ResponseEntity.noContent().build(); // 204
    }

    @DeleteMapping("/user/{userId}/read")
    public ResponseEntity<Long> deleteAllRead(@PathVariable Long userId) {
        long removed = notificationService.deleteAllReadForUser(userId);
        return ResponseEntity.ok(removed);
    }


}
