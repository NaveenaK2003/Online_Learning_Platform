package com.learnsphere.course.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
@AllArgsConstructor
public class InstructorAssignmentResponse {
    private String assignmentId;
    private String title;
    private String description;
    private String type; // project, quiz, assessment
    private int totalSubmissions;
    private int submittedCount;
    private int autoEvaluatedCount;
    private double averageGrade;
    private String duration;
    private String status; // active, completed, draft
}