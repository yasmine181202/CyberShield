package com.cybershield.notificationservice.listener;

import com.cybershield.notificationservice.config.RabbitMQConfig;
import com.cybershield.notificationservice.service.NotificationService;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

/**
 * Consumes incident creation events from RabbitMQ and creates persistent security notifications.
 */
@Component
public class IncidentEventListener {

    private final NotificationService notificationService;

    public IncidentEventListener(
            NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @RabbitListener(queues = RabbitMQConfig.QUEUE)
    public void handleIncidentCreated(String event) {

        // Extract incident information from the message
        String[] parts = event.split("\\|", 3);

        Long incidentId = Long.parseLong(parts[0]);
        String severity = parts[1];
        String title = parts[2];

        String message = "New " + severity
                + " security incident: " + title;

        // Persist the notification in MariaDB
        notificationService.create(message, incidentId);
    }
}