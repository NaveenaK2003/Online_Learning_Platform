package com.learnsphere.enrollment.controller;

import com.learnsphere.enrollment.dto.QuizResultDTO;
import com.learnsphere.enrollment.entity.QuizResult;
import com.learnsphere.enrollment.service.QuizResultService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;
import java.util.Map;

@RestController
@RequestMapping("/api/quiz-results")
@CrossOrigin(origins = "*")
public class QuizResultController {

    @Autowired
    private QuizResultService quizResultService;

    @PostMapping("/save")
    public ResponseEntity<?> saveQuizResult(@RequestBody QuizResultDTO quizResultDTO) {
        try {
            QuizResult savedResult = quizResultService.saveQuizResult(quizResultDTO);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Quiz result saved successfully",
                "quizResult", convertToDTO(savedResult)
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to save quiz result: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/user/{userId}/course/{courseId}")
    public ResponseEntity<?> getQuizResultsByUserAndCourse(
            @PathVariable String userId,
            @PathVariable String courseId) {
        try {
            List<QuizResult> results = quizResultService.getQuizResultsByUserAndCourse(userId, courseId);
            List<QuizResultDTO> resultDTOs = results.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "quizResults", resultDTOs
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to retrieve quiz results: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/user/{userId}/course/{courseId}/lesson/{lessonId}/type/{quizType}")
    public ResponseEntity<?> getQuizResultByUserAndLesson(
            @PathVariable String userId,
            @PathVariable String courseId,
            @PathVariable String lessonId,
            @PathVariable String quizType) {
        try {
            QuizResult result = quizResultService.getQuizResultByUserAndLesson(userId, courseId, lessonId, quizType);
            if (result != null) {
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "quizResult", convertToDTO(result)
                ));
            } else {
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "quizResult", null,
                    "message", "No quiz result found"
                ));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to retrieve quiz result: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/instructor/{instructorId}")
    public ResponseEntity<?> getQuizResultsByInstructor(@PathVariable String instructorId) {
        try {
            List<QuizResult> results = quizResultService.getQuizResultsByInstructor(instructorId);
            List<QuizResultDTO> resultDTOs = results.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "quizResults", resultDTOs
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to retrieve instructor quiz results: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<?> getQuizResultsByCourse(@PathVariable String courseId) {
        try {
            List<QuizResult> results = quizResultService.getQuizResultsByCourse(courseId);
            List<QuizResultDTO> resultDTOs = results.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "quizResults", resultDTOs
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to retrieve course quiz results: " + e.getMessage()
            ));
        }
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getQuizResultsByUser(@PathVariable String userId) {
        try {
            List<QuizResult> results = quizResultService.getQuizResultsByUser(userId);
            List<QuizResultDTO> resultDTOs = results.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "quizResults", resultDTOs
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to retrieve user quiz results: " + e.getMessage()
            ));
        }
    }

    @DeleteMapping("/{quizResultId}")
    public ResponseEntity<?> deleteQuizResult(@PathVariable String quizResultId) {
        try {
            boolean deleted = quizResultService.deleteQuizResult(quizResultId);
            if (deleted) {
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Quiz result deleted successfully"
                ));
            } else {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Quiz result not found"
                ));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to delete quiz result: " + e.getMessage()
            ));
        }
    }

    private QuizResultDTO convertToDTO(QuizResult quizResult) {
        return new QuizResultDTO(
            quizResult.getQuizResultId(),
            quizResult.getUserId(),
            quizResult.getCourseId(),
            quizResult.getLessonId(),
            quizResult.getQuizType(),
            quizResult.getScore(),
            quizResult.getTotalQuestions(),
            quizResult.getPercentage(),
            quizResult.getPassed(),
            quizResult.getCompletedAt(),
            quizResult.getInstructorId()
        );
    }
}
