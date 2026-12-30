package com.cybershield.notificationservice.dto;

import java.time.LocalDateTime;

public record NotificationDTO(
        Long id,
        String message,
        Long incidentId,
        boolean read,
        LocalDateTime createdAt
) {}