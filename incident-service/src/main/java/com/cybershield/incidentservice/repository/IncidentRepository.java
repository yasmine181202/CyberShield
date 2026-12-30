package com.cybershield.incidentservice.repository;

import com.cybershield.incidentservice.entity.Incident;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IncidentRepository
        extends JpaRepository<Incident, Long> {
}