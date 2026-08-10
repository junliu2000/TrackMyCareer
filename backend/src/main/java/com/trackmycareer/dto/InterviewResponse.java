package com.trackmycareer.dto;

import java.time.Instant;

public record InterviewResponse(
        Long id,
        Instant interviewDate,
        String roundName,
        String notes,
        Long jobId,
        String jobTitle,
        String companyName) {
}
