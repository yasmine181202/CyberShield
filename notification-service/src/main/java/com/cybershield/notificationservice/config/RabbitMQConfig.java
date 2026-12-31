package com.cybershield.notificationservice.config;

import org.springframework.amqp.core.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Defines the RabbitMQ exchange, durable notification queue and routing key binding.
 */
@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE =
            "cybershield.exchange";

    public static final String QUEUE =
            "cybershield.notifications.queue";

    public static final String ROUTING_KEY =
            "incident.created";

    @Bean
    public DirectExchange incidentExchange() {
        return new DirectExchange(EXCHANGE);
    }

    @Bean
    public Queue notificationQueue() {
        return new Queue(QUEUE, true);
    }

    @Bean
    public Binding notificationBinding(
            Queue notificationQueue,
            DirectExchange incidentExchange) {

        return BindingBuilder
                .bind(notificationQueue)
                .to(incidentExchange)
                .with(ROUTING_KEY);
    }
}