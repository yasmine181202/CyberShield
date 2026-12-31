package com.cybershield.incidentservice.controller;

import com.cybershield.incidentservice.dto.IncidentDTO;
import com.cybershield.incidentservice.service.IncidentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Exposes REST endpoints for reporting, retrieving, updating and deleting security incidents.
 */
@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentService service;

    public IncidentController(IncidentService service) {
        this.service = service;
    }

    @GetMapping
    public List<IncidentDTO> findAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public IncidentDTO findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public IncidentDTO create(
            @Valid @RequestBody IncidentDTO dto) {
        return service.create(dto);
    }

    @PutMapping("/{id}")
    public IncidentDTO update(
            @PathVariable Long id,
            @Valid @RequestBody IncidentDTO dto) {
        return service.update(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}