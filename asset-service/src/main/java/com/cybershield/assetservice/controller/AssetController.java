package com.cybershield.assetservice.controller;

import com.cybershield.assetservice.dto.AssetDTO;
import com.cybershield.assetservice.service.AssetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Exposes REST endpoints for creating, retrieving, updating and deleting IT assets.
 */
@RestController
@RequestMapping("/api/assets")
public class AssetController {

    private final AssetService service;

    public AssetController(AssetService service) {
        this.service = service;
    }

    @GetMapping
    public List<AssetDTO> findAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public AssetDTO findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AssetDTO create(@Valid @RequestBody AssetDTO dto) {
        return service.create(dto);
    }

    @PutMapping("/{id}")
    public AssetDTO update(
            @PathVariable Long id,
            @Valid @RequestBody AssetDTO dto) {
        return service.update(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}