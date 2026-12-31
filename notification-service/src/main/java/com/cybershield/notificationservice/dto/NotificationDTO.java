package com.cybershield.notificationservice.dto;

import java.time.LocalDateTime;

/**
 * Transfers notification data between the business layer and REST API.
 */
public record NotificationDTO(
        Long id,
        String message,
        Long incidentId,
        boolean read,
        LocalDateTime createdAt
) {}