package com.trackmycareer.repository;

import com.trackmycareer.entity.Company;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, Long> {

    Optional<Company> findByCompanyNameIgnoreCase(String companyName);
}
