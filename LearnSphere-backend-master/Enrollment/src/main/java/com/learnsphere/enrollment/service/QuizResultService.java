package com.learnsphere.enrollment.service;

import com.learnsphere.enrollment.dto.QuizResultDTO;
import com.learnsphere.enrollment.entity.QuizResult;

import java.util.List;

public interface QuizResultService {
    
    QuizResult saveQuizResult(QuizResultDTO quizResultDTO);
    
    QuizResult getQuizResultById(String quizResultId);
    
    List<QuizResult> getQuizResultsByUserAndCourse(String userId, String courseId);
    
    QuizResult getQuizResultByUserAndLesson(String userId, String courseId, String lessonId, String quizType);
    
    List<QuizResult> getQuizResultsByInstructor(String instructorId);
    
    List<QuizResult> getQuizResultsByCourse(String courseId);
    
    List<QuizResult> getQuizResultsByUser(String userId);
    
    boolean deleteQuizResult(String quizResultId);
}
