package com.cybershield.notificationservice.controller;

import com.cybershield.notificationservice.dto.NotificationDTO;
import com.cybershield.notificationservice.service.NotificationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Exposes REST endpoints for retrieving notifications, counting unread alerts, marking alerts as read and deleting them.
 */
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(
            NotificationService service) {
        this.service = service;
    }

    @GetMapping
    public List<NotificationDTO> findAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public NotificationDTO findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @GetMapping("/unread")
    public List<NotificationDTO> findUnread() {
        return service.findUnread();
    }

    @GetMapping("/unread/count")
    public Map<String, Long> countUnread() {
        return Map.of("count", service.countUnread());
    }

    @PatchMapping("/{id}/read")
    public NotificationDTO markAsRead(@PathVariable Long id) {
        return service.markAsRead(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}