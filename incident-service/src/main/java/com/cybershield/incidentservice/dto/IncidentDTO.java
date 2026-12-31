package com.cybershield.incidentservice.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

/**
 * Transfers incident information between application layers and validates severity, status and asset references.
 */
public record IncidentDTO(

        Long id,

        @NotBlank
        @Size(max = 150)
        String title,

        @NotBlank
        String description,

        @NotBlank
        @Pattern(regexp = "LOW|MEDIUM|HIGH|CRITICAL")
        String severity,

        @NotBlank
        @Pattern(regexp = "OPEN|IN_PROGRESS|RESOLVED|CLOSED")
        String status,

        @NotNull
        @Positive
        Long assetId,

        LocalDateTime createdAt

) {}