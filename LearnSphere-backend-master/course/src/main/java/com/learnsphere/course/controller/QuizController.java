package com.learnsphere.course.controller;

import com.learnsphere.course.entity.QuizConfig;
import com.learnsphere.course.entity.QuizQuestion;
import com.learnsphere.course.service.QuizService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/quiz")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "*"})
public class QuizController {

    private final QuizService quizService;

    @Autowired
    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    // Create a new quiz
    @PostMapping
    public ResponseEntity<QuizConfig> createQuiz(@RequestBody QuizConfig quizConfig) {
        return new ResponseEntity<>(quizService.createQuiz(quizConfig), HttpStatus.CREATED);
    }
    
    // Create a new quiz for a course
    @PostMapping("/course/{courseId}")
    public ResponseEntity<QuizConfig> createQuizForCourse(
            @PathVariable String courseId,
            @RequestBody QuizConfig quizConfig) {
        return new ResponseEntity<>(quizService.createQuizForCourse(courseId, quizConfig), HttpStatus.CREATED);
    }

    // Get quiz by ID
    @GetMapping("/{quizId}")
    public ResponseEntity<QuizConfig> getQuizById(@PathVariable String quizId) {
        return new ResponseEntity<>(quizService.getQuizById(quizId), HttpStatus.OK);
    }

    // Get all quizzes for a course
    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<QuizConfig>> getQuizzesByCourseId(@PathVariable String courseId) {
        return new ResponseEntity<>(quizService.getQuizzesByCourseId(courseId), HttpStatus.OK);
    }

    // Update a quiz
    @PutMapping("/{quizId}")
    public ResponseEntity<QuizConfig> updateQuiz(@PathVariable String quizId, @RequestBody QuizConfig quizConfig) {
        return new ResponseEntity<>(quizService.updateQuiz(quizId, quizConfig), HttpStatus.OK);
    }

    // Delete a quiz
    @DeleteMapping("/{quizId}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable String quizId) {
        quizService.deleteQuiz(quizId);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    // Add a question to a quiz
    @PostMapping("/{quizId}/questions")
    public ResponseEntity<QuizConfig> addQuestionToQuiz(@PathVariable String quizId, @RequestBody QuizQuestion question) {
        return new ResponseEntity<>(quizService.addQuestionToQuiz(quizId, question), HttpStatus.OK);
    }

    // Update a question in a quiz
    @PutMapping("/{quizId}/questions/{questionIndex}")
    public ResponseEntity<QuizConfig> updateQuizQuestion(
            @PathVariable String quizId,
            @PathVariable int questionIndex,
            @RequestBody QuizQuestion question) {
        return new ResponseEntity<>(quizService.updateQuizQuestion(quizId, questionIndex, question), HttpStatus.OK);
    }

    // Remove a question from a quiz
    @DeleteMapping("/{quizId}/questions/{questionIndex}")
    public ResponseEntity<QuizConfig> removeQuestionFromQuiz(
            @PathVariable String quizId,
            @PathVariable int questionIndex) {
        return new ResponseEntity<>(quizService.removeQuestionFromQuiz(quizId, questionIndex), HttpStatus.OK);
    }
}