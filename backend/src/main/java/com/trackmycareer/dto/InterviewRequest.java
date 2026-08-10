package com.trackmycareer.dto;

import jakarta.validation.constraints.NotNull;
import java.time.Instant;

public record InterviewRequest(
        @NotNull Long jobId,
        Instant interviewDate,
        String roundName,
        String notes) {
}
