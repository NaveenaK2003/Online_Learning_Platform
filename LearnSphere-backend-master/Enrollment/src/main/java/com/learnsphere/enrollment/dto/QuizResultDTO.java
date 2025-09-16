package com.learnsphere.enrollment.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuizResultDTO {
    private String quizResultId;
    private String userId;
    private String courseId;
    private String lessonId;
    private String quizType;
    private Integer score;
    private Integer totalQuestions;
    private Double percentage;
    private Boolean passed;
    private LocalDateTime completedAt;
    private String instructorId;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
class QuizResultRequest {
    private String userId;
    private String courseId;
    private String lessonId;
    private String quizType;
    private Integer score;
    private Integer totalQuestions;
    private Boolean passed;
    private String instructorId;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
class QuizResultResponse {
    private boolean success;
    private String message;
    private QuizResultDTO quizResult;
}
