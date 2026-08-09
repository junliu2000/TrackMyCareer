package com.trackmycareer.dto;

import java.util.List;

public record DashboardSummaryResponse(
        long totalApplied,
        long interviews,
        long offers,
        long rejected,
        List<UpcomingDeadlineResponse> upcomingDeadlines) {
}
