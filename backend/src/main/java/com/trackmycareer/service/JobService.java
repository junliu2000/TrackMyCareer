package com.trackmycareer.service;

import com.trackmycareer.dto.JobOptionResponse;
import com.trackmycareer.dto.JobRequest;
import com.trackmycareer.dto.JobResponse;
import com.trackmycareer.entity.ApplicationStatus;
import com.trackmycareer.entity.Company;
import com.trackmycareer.entity.Job;
import com.trackmycareer.entity.User;
import com.trackmycareer.repository.CompanyRepository;
import com.trackmycareer.repository.JobRepository;
import com.trackmycareer.repository.JobSpecifications;
import com.trackmycareer.repository.UserRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    public JobService(JobRepository jobRepository, CompanyRepository companyRepository, UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public Page<JobResponse> list(String username, String search, ApplicationStatus status, Pageable pageable) {
        User user = resolveUser(username);

        Specification<Job> spec = JobSpecifications.forUser(user.getId());
        if (search != null && !search.isBlank()) {
            spec = spec.and(JobSpecifications.titleOrCompanyContains(search));
        }
        if (status != null) {
            spec = spec.and(JobSpecifications.hasStatus(status));
        }

        return jobRepository.findAll(spec, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<JobOptionResponse> listOptions(String username) {
        User user = resolveUser(username);
        return jobRepository.findByUserIdOrderByJobTitleAsc(user.getId()).stream()
                .map(job -> new JobOptionResponse(job.getId(), job.getJobTitle(), job.getCompany().getCompanyName()))
                .toList();
    }

    @Transactional
    public JobResponse create(String username, JobRequest request) {
        User user = resolveUser(username);

        Job job = new Job();
        job.setUser(user);
        job.setCreatedAt(Instant.now());
        applyRequest(job, request);

        return toResponse(jobRepository.save(job));
    }

    @Transactional
    public JobResponse update(String username, Long jobId, JobRequest request) {
        Job job = loadOwnedJob(username, jobId);
        applyRequest(job, request);
        return toResponse(jobRepository.save(job));
    }

    @Transactional
    public void delete(String username, Long jobId) {
        Job job = loadOwnedJob(username, jobId);
        jobRepository.delete(job);
    }

    private Job loadOwnedJob(String username, Long jobId) {
        User user = resolveUser(username);
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
        if (!job.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found");
        }
        return job;
    }

    private void applyRequest(Job job, JobRequest request) {
        job.setJobTitle(request.jobTitle());
        job.setJobDescription(request.jobDescription());
        job.setCoverLetter(request.coverLetter());
        job.setAppliedStatus(request.appliedStatus());
        job.setAppliedDate(request.appliedDate());
        job.setDeadline(request.deadline());
        job.setJobUrl(request.jobUrl());
        job.setJobSource(request.jobSource());
        job.setSalaryRange(request.salaryRange());
        job.setCompany(resolveOrCreateCompany(request.companyName()));
        job.setUpdatedAt(Instant.now());
    }

    private Company resolveOrCreateCompany(String companyName) {
        return companyRepository.findByCompanyNameIgnoreCase(companyName)
                .orElseGet(() -> {
                    Company company = new Company();
                    company.setCompanyName(companyName);
                    company.setCreatedAt(Instant.now());
                    company.setUpdatedAt(Instant.now());
                    return companyRepository.save(company);
                });
    }

    private User resolveUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }

    private JobResponse toResponse(Job job) {
        return new JobResponse(
                job.getId(),
                job.getJobTitle(),
                job.getJobDescription(),
                job.getCoverLetter(),
                job.getAppliedStatus(),
                job.getAppliedDate(),
                job.getDeadline(),
                job.getJobUrl(),
                job.getJobSource(),
                job.getSalaryRange(),
                job.getCompany().getCompanyName(),
                job.getCreatedAt(),
                job.getUpdatedAt());
    }
}
