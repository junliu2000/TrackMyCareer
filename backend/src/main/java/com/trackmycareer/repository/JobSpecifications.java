package com.trackmycareer.repository;

import com.trackmycareer.entity.ApplicationStatus;
import com.trackmycareer.entity.Job;
import org.springframework.data.jpa.domain.Specification;

public final class JobSpecifications {

    private JobSpecifications() {
    }

    public static Specification<Job> forUser(Long userId) {
        return (root, query, cb) -> cb.equal(root.get("user").get("id"), userId);
    }

    public static Specification<Job> titleOrCompanyContains(String search) {
        String pattern = "%" + search.toLowerCase() + "%";
        return (root, query, cb) -> cb.or(
                cb.like(cb.lower(root.get("jobTitle")), pattern),
                cb.like(cb.lower(root.join("company").get("companyName")), pattern));
    }

    public static Specification<Job> hasStatus(ApplicationStatus status) {
        return (root, query, cb) -> cb.equal(root.get("appliedStatus"), status);
    }
}
