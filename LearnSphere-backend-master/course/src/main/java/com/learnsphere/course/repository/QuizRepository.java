package com.learnsphere.course.repository;

import com.learnsphere.course.entity.QuizConfig;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizRepository extends MongoRepository<QuizConfig, String> {
    
    // Find all quizzes by courseId field
    List<QuizConfig> findByCourseId(String courseId);
    
    // Legacy query - Find all quizzes in a course by searching through course content
    @Query(value = "{'courseSession.content.quiz_config': {$exists: true}, 'courseId': ?0}")
    List<QuizConfig> findQuizzesByCourseId(String courseId);
}