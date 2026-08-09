package com.trackmycareer.dto;

import java.time.LocalDate;

public record UpcomingDeadlineResponse(Long jobId, String jobTitle, String companyName, LocalDate deadline) {
}
