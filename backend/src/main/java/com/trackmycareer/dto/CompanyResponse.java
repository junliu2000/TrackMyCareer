package com.trackmycareer.dto;

import java.time.Instant;

public record CompanyResponse(
        Long id,
        String companyName,
        String about,
        long jobCount,
        Instant createdAt,
        Instant updatedAt) {
}
