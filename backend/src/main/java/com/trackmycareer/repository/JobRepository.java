package com.trackmycareer.repository;

import com.trackmycareer.entity.ApplicationStatus;
import com.trackmycareer.entity.Job;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobRepository extends JpaRepository<Job, Long> {

    long countByUserIdAndAppliedStatusNot(Long userId, ApplicationStatus status);

    long countByUserIdAndAppliedStatus(Long userId, ApplicationStatus status);

    List<Job> findByUserIdAndAppliedDateIsNullAndDeadlineBetweenOrderByDeadlineAsc(
            Long userId, LocalDate start, LocalDate end);
}
