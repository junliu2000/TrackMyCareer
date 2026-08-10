package com.trackmycareer.service;

import com.trackmycareer.dto.InterviewRequest;
import com.trackmycareer.dto.InterviewResponse;
import com.trackmycareer.entity.Interview;
import com.trackmycareer.entity.Job;
import com.trackmycareer.entity.User;
import com.trackmycareer.repository.InterviewRepository;
import com.trackmycareer.repository.JobRepository;
import com.trackmycareer.repository.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public InterviewService(
            InterviewRepository interviewRepository, JobRepository jobRepository, UserRepository userRepository) {
        this.interviewRepository = interviewRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<InterviewResponse> list(String username) {
        User user = resolveUser(username);
        return interviewRepository.findByJobUserIdOrderByInterviewDateAsc(user.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public InterviewResponse create(String username, InterviewRequest request) {
        User user = resolveUser(username);
        Job job = loadOwnedJob(user, request.jobId());

        Interview interview = new Interview();
        interview.setJob(job);
        applyRequest(interview, request);

        return toResponse(interviewRepository.save(interview));
    }

    @Transactional
    public InterviewResponse update(String username, Long interviewId, InterviewRequest request) {
        User user = resolveUser(username);
        Interview interview = loadOwnedInterview(user, interviewId);
        Job job = loadOwnedJob(user, request.jobId());

        interview.setJob(job);
        applyRequest(interview, request);

        return toResponse(interviewRepository.save(interview));
    }

    @Transactional
    public void delete(String username, Long interviewId) {
        User user = resolveUser(username);
        Interview interview = loadOwnedInterview(user, interviewId);
        interviewRepository.delete(interview);
    }

    private Job loadOwnedJob(User user, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
        if (!job.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found");
        }
        return job;
    }

    private Interview loadOwnedInterview(User user, Long interviewId) {
        Interview interview = interviewRepository.findById(interviewId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Interview not found"));
        if (!interview.getJob().getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Interview not found");
        }
        return interview;
    }

    private void applyRequest(Interview interview, InterviewRequest request) {
        interview.setInterviewDate(request.interviewDate());
        interview.setRoundName(request.roundName());
        interview.setNotes(request.notes());
    }

    private User resolveUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }

    private InterviewResponse toResponse(Interview interview) {
        Job job = interview.getJob();
        return new InterviewResponse(
                interview.getId(),
                interview.getInterviewDate(),
                interview.getRoundName(),
                interview.getNotes(),
                job.getId(),
                job.getJobTitle(),
                job.getCompany().getCompanyName());
    }
}
