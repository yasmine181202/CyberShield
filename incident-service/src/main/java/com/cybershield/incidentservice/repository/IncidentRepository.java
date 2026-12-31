package com.cybershield.incidentservice.repository;

import com.cybershield.incidentservice.entity.Incident;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Provides persistence and CRUD operations for security incidents using Spring Data JPA.
 */
public interface IncidentRepository
        extends JpaRepository<Incident, Long> {
}