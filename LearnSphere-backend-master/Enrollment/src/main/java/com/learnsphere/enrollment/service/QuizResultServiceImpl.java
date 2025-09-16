package com.learnsphere.enrollment.service;

import com.learnsphere.enrollment.dto.QuizResultDTO;
import com.learnsphere.enrollment.entity.QuizResult;
import com.learnsphere.enrollment.repository.QuizResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class QuizResultServiceImpl implements QuizResultService {

    @Autowired
    private QuizResultRepository quizResultRepository;

    private final AtomicLong quizResultCounter = new AtomicLong(1);

    @Override
    public QuizResult saveQuizResult(QuizResultDTO quizResultDTO) {
        QuizResult quizResult = new QuizResult();
        quizResult.setQuizResultId(generateQuizResultId());
        quizResult.setUserId(quizResultDTO.getUserId());
        quizResult.setCourseId(quizResultDTO.getCourseId());
        quizResult.setLessonId(quizResultDTO.getLessonId());
        quizResult.setQuizType(quizResultDTO.getQuizType());
        quizResult.setScore(quizResultDTO.getScore());
        quizResult.setTotalQuestions(quizResultDTO.getTotalQuestions());
        quizResult.setPercentage(calculatePercentage(quizResultDTO.getScore(), quizResultDTO.getTotalQuestions()));
        quizResult.setPassed(quizResultDTO.getPassed());
        quizResult.setCompletedAt(LocalDateTime.now());
        quizResult.setInstructorId(quizResultDTO.getInstructorId());

        return quizResultRepository.save(quizResult);
    }

    @Override
    public QuizResult getQuizResultById(String quizResultId) {
        return quizResultRepository.findById(quizResultId)
                .orElseThrow(() -> new RuntimeException("Quiz result not found with ID: " + quizResultId));
    }

    @Override
    public List<QuizResult> getQuizResultsByUserAndCourse(String userId, String courseId) {
        return quizResultRepository.findByUserIdAndCourseId(userId, courseId);
    }

    @Override
    public QuizResult getQuizResultByUserAndLesson(String userId, String courseId, String lessonId, String quizType) {
        Optional<QuizResult> quizResult = quizResultRepository.findByUserIdAndCourseIdAndLessonIdAndQuizType(
                userId, courseId, lessonId, quizType);
        return quizResult.orElse(null);
    }

    @Override
    public List<QuizResult> getQuizResultsByInstructor(String instructorId) {
        return quizResultRepository.findByInstructorId(instructorId);
    }

    @Override
    public List<QuizResult> getQuizResultsByCourse(String courseId) {
        return quizResultRepository.findByCourseId(courseId);
    }
    
    @Override
    public List<QuizResult> getQuizResultsByUser(String userId) {
        return quizResultRepository.findByUserId(userId);
    }

    @Override
    public boolean deleteQuizResult(String quizResultId) {
        if (quizResultRepository.existsById(quizResultId)) {
            quizResultRepository.deleteById(quizResultId);
            return true;
        }
        return false;
    }

    private String generateQuizResultId() {
        return "QR" + System.currentTimeMillis() + "_" + quizResultCounter.getAndIncrement();
    }

    private Double calculatePercentage(Integer score, Integer totalQuestions) {
        if (totalQuestions == null || totalQuestions == 0) {
            return 0.0;
        }
        return (double) score / totalQuestions * 100;
    }
}
