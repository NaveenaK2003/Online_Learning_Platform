package com.example.learnsphere.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentDTO {
    
    @JsonProperty("userId")
    @NotBlank(message = "User ID is required")
    private Long userId;

    @JsonProperty("fullName")
    @NotBlank(message = "Full name is required")
    private String fullName;

    @Email(message = "Email must be valid")
    @NotBlank(message = "Email is required")
    private String email;

    @JsonProperty("phoneNumber")
    private String phoneNumber;

    private String address;

    private String about;

    @JsonProperty("portfolioWebsiteUrl")
    private String portfolioWebsiteUrl;
} 