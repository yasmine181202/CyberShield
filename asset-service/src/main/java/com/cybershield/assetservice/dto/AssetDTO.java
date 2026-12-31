package com.cybershield.assetservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Transfers asset information between the presentation and business layers and defines input validation constraints.
 */
public record AssetDTO(

        Long id,

        @NotBlank
        @Size(max = 100)
        String name,

        @NotBlank
        @Size(max = 50)
        String type,

        @NotBlank
        @Size(max = 45)
        String ipAddress,

        @NotBlank
        @Size(max = 30)
        String status,

        @Size(max = 150)
        String location

) {
}