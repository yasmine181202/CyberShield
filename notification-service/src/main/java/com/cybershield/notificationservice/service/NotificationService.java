package com.cybershield.notificationservice.service;

import com.cybershield.notificationservice.dto.NotificationDTO;
import com.cybershield.notificationservice.entity.Notification;
import com.cybershield.notificationservice.repository.NotificationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Implements notification creation, retrieval, read status management and deletion.
 */
@Service
public class NotificationService {

    private final NotificationRepository repository;

    public NotificationService(
            NotificationRepository repository) {
        this.repository = repository;
    }

    public List<NotificationDTO> findAll() {
        return repository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDTO)
                .toList();
    }

    public List<NotificationDTO> findUnread() {
        return repository.findByReadFalseOrderByCreatedAtDesc()
                .stream()
                .map(this::toDTO)
                .toList();
    }

    public long countUnread() {
        return repository.countByReadFalse();
    }

    public NotificationDTO findById(Long id) {
        return toDTO(getNotification(id));
    }

    // Called when an incident event is received
    public NotificationDTO create(
            String message, Long incidentId) {

        Notification notification = new Notification();

        notification.setMessage(message);
        notification.setIncidentId(incidentId);
        notification.setRead(false);
        notification.setCreatedAt(LocalDateTime.now());

        return toDTO(repository.save(notification));
    }

    public NotificationDTO markAsRead(Long id) {

        Notification notification = getNotification(id);
        notification.setRead(true);

        return toDTO(repository.save(notification));
    }

    public void delete(Long id) {
        repository.delete(getNotification(id));
    }

    private Notification getNotification(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Notification not found: " + id
                ));
    }

    private NotificationDTO toDTO(Notification notification) {
        return new NotificationDTO(
                notification.getId(),
                notification.getMessage(),
                notification.getIncidentId(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}