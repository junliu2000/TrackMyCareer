package com.trackmycareer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record NoteRequest(@NotNull Long jobId, @NotBlank String note) {
}
