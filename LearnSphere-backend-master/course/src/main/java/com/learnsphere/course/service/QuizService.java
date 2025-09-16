package com.learnsphere.course.service;

import com.learnsphere.course.entity.QuizConfig;
import com.learnsphere.course.entity.QuizQuestion;

import java.util.List;

public interface QuizService {

    // Create a new quiz
    QuizConfig createQuiz(QuizConfig quizConfig);
    
    // Create a new quiz for a course
    QuizConfig createQuizForCourse(String courseId, QuizConfig quizConfig);

    // Get quiz by ID
    QuizConfig getQuizById(String quizId);

    // Get all quizzes for a course
    List<QuizConfig> getQuizzesByCourseId(String courseId);

    // Update a quiz
    QuizConfig updateQuiz(String quizId, QuizConfig quizConfig);

    // Delete a quiz
    void deleteQuiz(String quizId);

    // Add a question to a quiz
    QuizConfig addQuestionToQuiz(String quizId, QuizQuestion question);

    // Update a question in a quiz
    QuizConfig updateQuizQuestion(String quizId, int questionIndex, QuizQuestion question);

    // Remove a question from a quiz
    QuizConfig removeQuestionFromQuiz(String quizId, int questionIndex);
}