package com.learnsphere.enrollment.repository;

import com.learnsphere.enrollment.entity.QuizResult;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizResultRepository extends MongoRepository<QuizResult, String> {
    
    List<QuizResult> findByUserIdAndCourseId(String userId, String courseId);
    
    Optional<QuizResult> findByUserIdAndCourseIdAndLessonIdAndQuizType(
        String userId, String courseId, String lessonId, String quizType);
    
    List<QuizResult> findByInstructorId(String instructorId);
    
    List<QuizResult> findByCourseId(String courseId);
    
    List<QuizResult> findByUserId(String userId);
}
