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
@Document(collection = "quiz_results")
public class QuizResult {

    @Id
    private String quizResultId;
    private String userId;
    private String courseId;
    private String lessonId;
    private String quizType; // "quiz", "assignment", "coding"
    private Integer score; // Raw score (e.g., 8 out of 10)
    private Integer totalQuestions; // Total questions in the quiz
    private Double percentage; // Percentage score
    private Boolean passed; // Whether the quiz was passed
    private LocalDateTime completedAt;
    private String instructorId; // Store instructor ID for reference
}
