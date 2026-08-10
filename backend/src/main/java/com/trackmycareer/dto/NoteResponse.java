package com.trackmycareer.dto;

import java.time.Instant;

public record NoteResponse(
        Long id,
        String note,
        Instant createdAt,
        Long jobId,
        String jobTitle,
        String companyName) {
}
