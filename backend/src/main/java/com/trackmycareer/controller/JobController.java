package com.trackmycareer.controller;

import com.trackmycareer.dto.JobOptionResponse;
import com.trackmycareer.dto.JobRequest;
import com.trackmycareer.dto.JobResponse;
import com.trackmycareer.entity.ApplicationStatus;
import com.trackmycareer.service.JobService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping
    public Page<JobResponse> list(
            Authentication authentication,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ApplicationStatus status,
            Pageable pageable) {
        return jobService.list(authentication.getName(), search, status, pageable);
    }

    @GetMapping("/options")
    public List<JobOptionResponse> options(Authentication authentication) {
        return jobService.listOptions(authentication.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobResponse create(Authentication authentication, @Valid @RequestBody JobRequest request) {
        return jobService.create(authentication.getName(), request);
    }

    @PutMapping("/{id}")
    public JobResponse update(
            Authentication authentication, @PathVariable Long id, @Valid @RequestBody JobRequest request) {
        return jobService.update(authentication.getName(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication authentication, @PathVariable Long id) {
        jobService.delete(authentication.getName(), id);
    }
}
