package com.learnsphere.course.dto;



import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
@Data
@NoArgsConstructor
@AllArgsConstructor
public class InstructorStudentResponse {
    private String enrollmentId;
    private String userId;
    private String username;
    private String email;
    private double progress;
    private LocalDateTime lastActivity;
    private int assignmentsCompleted;
    private int totalAssignments;
    private String grade;
    private String status; // ACTIVE, COMPLETED, DROPPED
    private LocalDateTime enrollmentDate;
}