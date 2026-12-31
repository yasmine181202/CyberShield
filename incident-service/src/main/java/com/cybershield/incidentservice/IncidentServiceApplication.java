package com.cybershield.incidentservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

/**
 * Starts the Incident microservice and enables OpenFeign clients for synchronous communication.
 */
@SpringBootApplication
@EnableFeignClients
public class IncidentServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(
                IncidentServiceApplication.class, args);
    }
}