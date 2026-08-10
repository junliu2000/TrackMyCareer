package com.trackmycareer.dto;

import com.trackmycareer.entity.ApplicationStatus;
import java.time.Instant;
import java.time.LocalDate;

public record JobResponse(
        Long id,
        String jobTitle,
        String jobDescription,
        String coverLetter,
        ApplicationStatus appliedStatus,
        LocalDate appliedDate,
        LocalDate deadline,
        String jobUrl,
        String jobSource,
        String salaryRange,
        String companyName,
        Instant createdAt,
        Instant updatedAt) {
}
