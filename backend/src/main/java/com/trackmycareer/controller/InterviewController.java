package com.trackmycareer.controller;

import com.trackmycareer.dto.InterviewRequest;
import com.trackmycareer.dto.InterviewResponse;
import com.trackmycareer.service.InterviewService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {

    private final InterviewService interviewService;

    public InterviewController(InterviewService interviewService) {
        this.interviewService = interviewService;
    }

    @GetMapping
    public List<InterviewResponse> list(Authentication authentication) {
        return interviewService.list(authentication.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InterviewResponse create(Authentication authentication, @Valid @RequestBody InterviewRequest request) {
        return interviewService.create(authentication.getName(), request);
    }

    @PutMapping("/{id}")
    public InterviewResponse update(
            Authentication authentication, @PathVariable Long id, @Valid @RequestBody InterviewRequest request) {
        return interviewService.update(authentication.getName(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication authentication, @PathVariable Long id) {
        interviewService.delete(authentication.getName(), id);
    }
}
