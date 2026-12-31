package com.cybershield.incidentservice.service;

import com.cybershield.incidentservice.client.AssetClient;
import com.cybershield.incidentservice.dto.IncidentDTO;
import com.cybershield.incidentservice.entity.Incident;
import com.cybershield.incidentservice.repository.IncidentRepository;
import feign.FeignException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.cybershield.incidentservice.publisher.IncidentEventPublisher;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Implements incident management, synchronous asset validation and asynchronous event publication.
 */
@Service
public class IncidentService {

    private final IncidentRepository repository;
    private final AssetClient assetClient;
    private final IncidentEventPublisher eventPublisher;
    public IncidentService(
            IncidentRepository repository,
            AssetClient assetClient,
            IncidentEventPublisher eventPublisher) {

        this.repository = repository;
        this.assetClient = assetClient;
        this.eventPublisher = eventPublisher;
    }

    public List<IncidentDTO> findAll() {
        return repository.findAll()
                .stream()
                .map(this::toDTO)
                .toList();
    }

    public IncidentDTO findById(Long id) {
        return toDTO(getIncident(id));
    }

    public IncidentDTO create(IncidentDTO dto) {

        // Synchronous communication with Asset Service
        validateAsset(dto.assetId());

        Incident incident = new Incident();

        applyDTO(incident, dto);
        incident.setCreatedAt(LocalDateTime.now());

        IncidentDTO savedIncident =
                toDTO(repository.save(incident));

        // Asynchronous communication through RabbitMQ
        eventPublisher.publishIncidentCreated(savedIncident);

        return savedIncident;
    }

    public IncidentDTO update(Long id, IncidentDTO dto) {

        Incident incident = getIncident(id);

        validateAsset(dto.assetId());
        applyDTO(incident, dto);

        return toDTO(repository.save(incident));
    }

    public void delete(Long id) {
        repository.delete(getIncident(id));
    }

    private Incident getIncident(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Incident not found: " + id
                ));
    }

    private void validateAsset(Long assetId) {
        try {
            assetClient.findById(assetId);
        } catch (FeignException.NotFound e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Asset not found: " + assetId
            );
        } catch (FeignException e) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Asset Service unavailable"
            );
        }
    }

    private void applyDTO(Incident incident, IncidentDTO dto) {
        incident.setTitle(dto.title());
        incident.setDescription(dto.description());
        incident.setSeverity(dto.severity());
        incident.setStatus(dto.status());
        incident.setAssetId(dto.assetId());
    }

    private IncidentDTO toDTO(Incident incident) {
        return new IncidentDTO(
                incident.getId(),
                incident.getTitle(),
                incident.getDescription(),
                incident.getSeverity(),
                incident.getStatus(),
                incident.getAssetId(),
                incident.getCreatedAt()
        );
    }
}