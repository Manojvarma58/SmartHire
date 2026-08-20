package com.smarthire.backend.dto;

import com.smarthire.backend.entity.JobApplication.ApplicationStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class JobRequest {
    @NotBlank(message = "Company is required")
    private String company;

    @NotBlank(message = "Role is required")
    private String role;

    private String jobDescription;
    private ApplicationStatus status;
}