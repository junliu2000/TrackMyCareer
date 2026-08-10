package com.trackmycareer.service;

import com.trackmycareer.dto.CompanyRequest;
import com.trackmycareer.dto.CompanyResponse;
import com.trackmycareer.entity.Company;
import com.trackmycareer.repository.CompanyRepository;
import com.trackmycareer.repository.JobRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;

    public CompanyService(CompanyRepository companyRepository, JobRepository jobRepository) {
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
    }

    @Transactional(readOnly = true)
    public List<CompanyResponse> list() {
        return companyRepository.findAll(Sort.by("companyName")).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CompanyResponse create(CompanyRequest request) {
        companyRepository.findByCompanyNameIgnoreCase(request.companyName()).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A company with this name already exists");
        });

        Company company = new Company();
        company.setCompanyName(request.companyName());
        company.setAbout(request.about());
        company.setCreatedAt(Instant.now());
        company.setUpdatedAt(Instant.now());

        return toResponse(companyRepository.save(company));
    }

    @Transactional
    public CompanyResponse update(Long companyId, CompanyRequest request) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Company not found"));

        companyRepository.findByCompanyNameIgnoreCase(request.companyName()).ifPresent(existing -> {
            if (!existing.getId().equals(companyId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "A company with this name already exists");
            }
        });

        company.setCompanyName(request.companyName());
        company.setAbout(request.about());
        company.setUpdatedAt(Instant.now());

        return toResponse(companyRepository.save(company));
    }

    @Transactional
    public void delete(Long companyId) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Company not found"));

        if (jobRepository.countByCompanyId(companyId) > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot delete a company with existing jobs");
        }

        companyRepository.delete(company);
    }

    private CompanyResponse toResponse(Company company) {
        long jobCount = jobRepository.countByCompanyId(company.getId());
        return new CompanyResponse(
                company.getId(),
                company.getCompanyName(),
                company.getAbout(),
                jobCount,
                company.getCreatedAt(),
                company.getUpdatedAt());
    }
}
