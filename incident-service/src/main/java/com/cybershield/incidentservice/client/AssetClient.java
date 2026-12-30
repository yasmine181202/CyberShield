package com.cybershield.incidentservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "asset-service")
public interface AssetClient {

    @GetMapping("/api/assets/{id}")
    AssetResponse findById(@PathVariable("id") Long id);

    record AssetResponse(
            Long id,
            String name,
            String type,
            String ipAddress,
            String status,
            String location
    ) {}
}