package com.trackmycareer.repository;

import com.trackmycareer.entity.Interview;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewRepository extends JpaRepository<Interview, Long> {

    List<Interview> findByJobUserIdOrderByInterviewDateAsc(Long userId);
}
