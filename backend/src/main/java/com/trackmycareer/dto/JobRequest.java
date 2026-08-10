package com.trackmycareer.dto;

import com.trackmycareer.entity.ApplicationStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record JobRequest(
        @NotBlank String jobTitle,
        @NotBlank String companyName,
        @NotNull ApplicationStatus appliedStatus,
        String jobDescription,
        String coverLetter,
        LocalDate appliedDate,
        LocalDate deadline,
        String jobUrl,
        String jobSource,
        String salaryRange) {
}
