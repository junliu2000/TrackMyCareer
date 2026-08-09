package com.trackmycareer.service;

import com.trackmycareer.dto.DashboardSummaryResponse;
import com.trackmycareer.dto.UpcomingDeadlineResponse;
import com.trackmycareer.entity.ApplicationStatus;
import com.trackmycareer.entity.Job;
import com.trackmycareer.entity.User;
import com.trackmycareer.repository.JobRepository;
import com.trackmycareer.repository.UserRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private static final int UPCOMING_DEADLINE_WINDOW_DAYS = 7;

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public DashboardService(JobRepository jobRepository, UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
        Long userId = user.getId();

        long totalApplied = jobRepository.countByUserIdAndAppliedStatusNot(userId, ApplicationStatus.WISHLIST);
        long interviews = jobRepository.countByUserIdAndAppliedStatus(userId, ApplicationStatus.INTERVIEW);
        long offers = jobRepository.countByUserIdAndAppliedStatus(userId, ApplicationStatus.OFFER);
        long rejected = jobRepository.countByUserIdAndAppliedStatus(userId, ApplicationStatus.REJECTED);

        LocalDate today = LocalDate.now();
        List<Job> upcoming = jobRepository.findByUserIdAndAppliedDateIsNullAndDeadlineBetweenOrderByDeadlineAsc(
                userId, today, today.plusDays(UPCOMING_DEADLINE_WINDOW_DAYS));

        List<UpcomingDeadlineResponse> upcomingDeadlines = upcoming.stream()
                .map(job -> new UpcomingDeadlineResponse(
                        job.getId(), job.getJobTitle(), job.getCompany().getCompanyName(), job.getDeadline()))
                .toList();

        return new DashboardSummaryResponse(totalApplied, interviews, offers, rejected, upcomingDeadlines);
    }
}
