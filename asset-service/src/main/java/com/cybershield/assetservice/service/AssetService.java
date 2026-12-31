package com.cybershield.assetservice.service;

import com.cybershield.assetservice.dto.AssetDTO;
import com.cybershield.assetservice.entity.Asset;
import com.cybershield.assetservice.repository.AssetRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Implements asset management business logic and conversion between entities and DTOs.
 */
@Service
public class AssetService {

    private final AssetRepository repository;

    public AssetService(AssetRepository repository) {
        this.repository = repository;
    }

    // Retrieve all assets
    public List<AssetDTO> findAll() {
        return repository.findAll()
                .stream()
                .map(this::toDTO)
                .toList();
    }

    // Retrieve an asset by its identifier
    public AssetDTO findById(Long id) {
        return toDTO(getAsset(id));
    }

    // Create a new asset
    public AssetDTO create(AssetDTO dto) {
        Asset asset = new Asset();
        updateFields(asset, dto);
        return toDTO(repository.save(asset));
    }

    // Update an existing asset
    public AssetDTO update(Long id, AssetDTO dto) {
        Asset asset = getAsset(id);
        updateFields(asset, dto);
        return toDTO(repository.save(asset));
    }

    // Delete an existing asset
    public void delete(Long id) {
        repository.delete(getAsset(id));
    }

    private Asset getAsset(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Asset not found: " + id
                ));
    }

    // Map DTO fields to the JPA entity
    private void updateFields(Asset asset, AssetDTO dto) {
        asset.setName(dto.name());
        asset.setType(dto.type());
        asset.setIpAddress(dto.ipAddress());
        asset.setStatus(dto.status());
        asset.setLocation(dto.location());
    }

    // Convert the JPA entity into a DTO
    private AssetDTO toDTO(Asset asset) {
        return new AssetDTO(
                asset.getId(),
                asset.getName(),
                asset.getType(),
                asset.getIpAddress(),
                asset.getStatus(),
                asset.getLocation()
        );
    }
}