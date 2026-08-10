package com.trackmycareer.dto;

import jakarta.validation.constraints.NotBlank;

public record CompanyRequest(@NotBlank String companyName, String about) {
}
