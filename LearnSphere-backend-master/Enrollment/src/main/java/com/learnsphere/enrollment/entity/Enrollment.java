package com.learnsphere.enrollment.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "enrollments")
public class Enrollment {

    @Id
    private String enrollmentId;
    private String userId;
    private String courseId;
    private LocalDateTime enrollmentDate;
    private String status; // "ACTIVE", "COMPLETED", "DROPPED"
    private LocalDateTime lastAccessed;
    private Double progress; // 0.0 to 100.0

    // Feedback fields
    private Integer rating; // 1-5 stars
    private String feedbackText;
    private LocalDateTime feedbackDate;
    private Boolean hasFeedback; // Flag to check if feedback exists
}