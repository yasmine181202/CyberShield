package com.cybershield.incidentservice.publisher;

import com.cybershield.incidentservice.dto.IncidentDTO;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class IncidentEventPublisher {

    private final RabbitTemplate rabbitTemplate;

    public IncidentEventPublisher(
            RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishIncidentCreated(IncidentDTO incident) {

        String event = incident.id()
                + "|" + incident.severity()
                + "|" + incident.title();

        rabbitTemplate.convertAndSend(
                "cybershield.exchange",
                "incident.created",
                event
        );
    }
}