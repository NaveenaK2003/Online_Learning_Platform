package com.example.learnsphere.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InstructorDTO {

    private Long userId;

    private Date dob;
    private String contactNumber;
    private String highestQualification;
    private String areaOfInterest;
    private Integer yearsOfExperience;
    private String linkedin;
    private String github;
    private String portfolio;
    private String twitter;
    private String address;

    private String bankHolderName;
    private String accountNumber;
    private String ifscCode;
    private String panNumber;
    private String aadharNumber;

    private List<String> skills;
    private String about;
    private String description;

    private List<CertificateDTO> certificates;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CertificateDTO {
        private String name;
        private String referenceId;
    }
}

