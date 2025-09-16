package com.learnsphere.enrollment.controller;



import com.learnsphere.enrollment.dto.EnrollmentResponse;
import com.learnsphere.enrollment.dto.FeedbackRequest;
import com.learnsphere.enrollment.entity.Enrollment;
import com.learnsphere.enrollment.service.CertificateGenerator;
import com.learnsphere.enrollment.service.EnrollmentService;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.io.*;
import java.net.URL;
import java.time.LocalDateTime;
import java.util.*;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.util.function.Supplier;
import java.util.stream.Collectors;

@RestController
@RequestMapping("api/enrollments")
@CrossOrigin(origins = "*")
public class EnrollmentController {

    @Autowired
    private EnrollmentService enrollmentService;


    @GetMapping("/check")
    public ResponseEntity<EnrollmentResponse.CheckEnrollmentResponse> checkEnrollment(
            @RequestParam String userId,
            @RequestParam String courseId) {

        // Get all enrollments for this user and course
        List<Enrollment> enrollments = enrollmentService.getAllEnrollmentsByUserIdAndCourseId(userId, courseId);
        
        if (enrollments.isEmpty()) {
            // No enrollments found
            return ResponseEntity.ok(new EnrollmentResponse.CheckEnrollmentResponse(
                    false, "User is not enrolled in this course", false));
        } else if (enrollments.size() == 1) {
            // One enrollment found - normal case
            return ResponseEntity.ok(new EnrollmentResponse.CheckEnrollmentResponse(
                    true, "User is enrolled in this course", true));
        } else {
            // Multiple enrollments found - this is a data issue that should be fixed
            // For now, return that the user is enrolled
            return ResponseEntity.ok(new EnrollmentResponse.CheckEnrollmentResponse(
                    true, "User is enrolled in this course (multiple enrollments found)", true));
        }
    }

    @PostMapping
    public ResponseEntity<EnrollmentResponse.CreateEnrollmentResponse> enrollUserInCourse(
            @RequestParam String userId,
            @RequestParam String courseId) {
        try {
            Enrollment enrollment = enrollmentService.enrollUserInCourse(userId, courseId);
            return ResponseEntity.ok(new EnrollmentResponse.CreateEnrollmentResponse(
                    true, "User enrolled successfully", enrollment.getEnrollmentId(), enrollment));
        } catch (Exception e) {
            // Log the error but don't print to console
            return ResponseEntity.ok(new EnrollmentResponse.CreateEnrollmentResponse(
                    false, "Failed to enroll user: " + e.getMessage(), null, null));
        }
    }

    @GetMapping("/{enrollmentId}")
    public ResponseEntity<Enrollment> getEnrollmentById(@PathVariable String enrollmentId) {
        Enrollment enrollment = enrollmentService.getEnrollmentById(enrollmentId);
        return ResponseEntity.ok(enrollment);
    }

    @GetMapping("/getAllEnrollments/{userId}")
    public ResponseEntity<EnrollmentResponse.GetEnrollmentsResponse> getAllEnrollmentsForUser(@PathVariable String userId) {
        List<Enrollment> enrollments = enrollmentService.getAllEnrollmentsForUser(userId);
        return ResponseEntity.ok(new EnrollmentResponse.GetEnrollmentsResponse(true, enrollments));
    }

    @GetMapping("getallenrollement/course/{id}")
    public ResponseEntity<List<Enrollment>> getAllEnrollement(@PathVariable("id") String id) {
        List<Enrollment> enrollments = enrollmentService.getAllEnrollmentsForCourse(id);
        return ResponseEntity.ok(enrollments);
    }
    @GetMapping("/getenrollmentcount/course/{id}")
    public ResponseEntity<Long> getEnrollmentCount(@PathVariable("id") String id) {
        long count = enrollmentService.countEnrollmentsForCourse(id);
        return ResponseEntity.ok(count);
    }

    @DeleteMapping("/deleteEnroll/{enrollmentId}")
    public ResponseEntity<EnrollmentResponse.DeleteEnrollmentResponse> deleteEnrollment(@PathVariable String enrollmentId) {
        enrollmentService.deleteEnrollment(enrollmentId);
        return ResponseEntity.ok(new EnrollmentResponse.DeleteEnrollmentResponse(true, "Enrollment deleted successfully"));
    }

    @GetMapping("/progress")
    public ResponseEntity<EnrollmentResponse.GetProgressResponse> getProgress(
            @RequestParam String userId,
            @RequestParam String courseId) {

        try {
            // Get all enrollments for this user and course
            List<Enrollment> enrollments = enrollmentService.getAllEnrollmentsByUserIdAndCourseId(userId, courseId);
            
            if (enrollments.isEmpty()) {
                // No enrollments found
                return ResponseEntity.ok(new EnrollmentResponse.GetProgressResponse(false, "Enrollment not found", null));
            } else if (enrollments.size() == 1) {
                // One enrollment found - normal case
                return ResponseEntity.ok(new EnrollmentResponse.GetProgressResponse(true, "Progress retrieved successfully", enrollments.get(0)));
            } else {
                // Multiple enrollments found - use the one with the highest progress
                Enrollment highestProgressEnrollment = enrollments.stream()
                        .max((e1, e2) -> Double.compare(e1.getProgress() != null ? e1.getProgress() : 0.0, 
                                                      e2.getProgress() != null ? e2.getProgress() : 0.0))
                        .orElse(enrollments.get(0));
                
                return ResponseEntity.ok(new EnrollmentResponse.GetProgressResponse(
                        true, "Progress retrieved successfully (multiple enrollments found)", highestProgressEnrollment));
            }
        } catch (RuntimeException e) {
            // Return a structured response instead of 404
            return ResponseEntity.ok(new EnrollmentResponse.GetProgressResponse(false, "Error retrieving enrollment: " + e.getMessage(), null));
        }
    }

    @PutMapping("/progress")
    public ResponseEntity<EnrollmentResponse.UpdateProgressResponse> updateProgress(
            @RequestParam String userId,
            @RequestParam String courseId,
            @RequestParam Double progress) {

        try {
            // Get all enrollments for this user and course
            List<Enrollment> enrollments = enrollmentService.getAllEnrollmentsByUserIdAndCourseId(userId, courseId);
            
            if (enrollments.isEmpty()) {
                // No enrollments found - return error
                return ResponseEntity.ok(new EnrollmentResponse.UpdateProgressResponse(
                        false, "No enrollment found to update", null));
            } else if (enrollments.size() == 1) {
                // One enrollment found - normal case
                Enrollment enrollment = enrollmentService.updateProgress(userId, courseId, progress);
                return ResponseEntity.ok(new EnrollmentResponse.UpdateProgressResponse(
                        true, "Progress updated successfully", enrollment));
            } else {
                // Multiple enrollments found - update the one with the highest progress
                Enrollment highestProgressEnrollment = enrollments.stream()
                        .max((e1, e2) -> Double.compare(e1.getProgress() != null ? e1.getProgress() : 0.0, 
                                                      e2.getProgress() != null ? e2.getProgress() : 0.0))
                        .orElse(enrollments.get(0));
                
                // Update this enrollment directly
                highestProgressEnrollment.setProgress(progress);
                highestProgressEnrollment.setLastAccessed(LocalDateTime.now());
                
                // Update status based on progress
                if (progress >= 100.0) {
                    highestProgressEnrollment.setStatus("COMPLETED");
                } else if (progress > 0.0) {
                    highestProgressEnrollment.setStatus("IN_PROGRESS");
                }
                
                Enrollment updatedEnrollment = enrollmentService.saveEnrollment(highestProgressEnrollment);
                return ResponseEntity.ok(new EnrollmentResponse.UpdateProgressResponse(
                        true, "Progress updated successfully (multiple enrollments found)", updatedEnrollment));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(new EnrollmentResponse.UpdateProgressResponse(
                    false, "Error updating progress: " + e.getMessage(), null));
        }
    }

    @PutMapping("/progress/checkbox")
    public ResponseEntity<EnrollmentResponse.UpdateProgressResponse> updateProgressByCheckbox(
            @RequestParam String userId,
            @RequestParam String courseId,
            @RequestParam int completedCheckboxes,
            @RequestParam int totalCheckboxes) {

        try {
            // Get all enrollments for this user and course
            List<Enrollment> enrollments = enrollmentService.getAllEnrollmentsByUserIdAndCourseId(userId, courseId);
            
            if (enrollments.isEmpty()) {
                // No enrollments found - return error
                return ResponseEntity.ok(new EnrollmentResponse.UpdateProgressResponse(
                        false, "No enrollment found to update", null));
            } else if (enrollments.size() == 1) {
                // One enrollment found - normal case
                Enrollment enrollment = enrollmentService.updateProgressByCheckbox(userId, courseId, completedCheckboxes, totalCheckboxes);
                return ResponseEntity.ok(new EnrollmentResponse.UpdateProgressResponse(
                        true, "Progress updated based on checkboxes", enrollment));
            } else {
                // Multiple enrollments found - update the one with the highest progress
                Enrollment highestProgressEnrollment = enrollments.stream()
                        .max((e1, e2) -> Double.compare(e1.getProgress() != null ? e1.getProgress() : 0.0, 
                                                      e2.getProgress() != null ? e2.getProgress() : 0.0))
                        .orElse(enrollments.get(0));
                
                // Calculate progress percentage
                Double progress = (double) (completedCheckboxes * 100) / totalCheckboxes;
                
                // Update this enrollment directly
                highestProgressEnrollment.setProgress(progress);
                highestProgressEnrollment.setLastAccessed(LocalDateTime.now());
                
                // Update status based on progress
                if (progress >= 100.0) {
                    highestProgressEnrollment.setStatus("COMPLETED");
                } else if (progress > 0.0) {
                    highestProgressEnrollment.setStatus("IN_PROGRESS");
                } else {
                    highestProgressEnrollment.setStatus("ENROLLED");
                }
                
                Enrollment updatedEnrollment = enrollmentService.saveEnrollment(highestProgressEnrollment);
                return ResponseEntity.ok(new EnrollmentResponse.UpdateProgressResponse(
                        true, "Progress updated based on checkboxes (multiple enrollments found)", updatedEnrollment));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(new EnrollmentResponse.UpdateProgressResponse(
                    false, "Error updating progress by checkbox: " + e.getMessage(), null));
        }
    }

    @PutMapping("/progress/test")
    public ResponseEntity<EnrollmentResponse.TestCompletionResponse> updateProgressByTestCompletion(
            @RequestParam String userId,
            @RequestParam String courseId,
            @RequestParam String testId,
            @RequestParam boolean passed,
            @RequestParam Double testWeight) {

        Enrollment enrollment = enrollmentService.updateProgressByTestCompletion(userId, courseId, testId, passed, testWeight);

        // Calculate progress added
        Double progressAdded = passed ? testWeight : 0.0;
        String message = passed ? "Test completed successfully and progress updated" : "Test failed, no progress added";

        return ResponseEntity.ok(new EnrollmentResponse.TestCompletionResponse(
                true, message, enrollment, testId, passed, testWeight, progressAdded));
    }

    @PutMapping("/progress/lesson")
    public ResponseEntity<EnrollmentResponse.LessonCompletionResponse> updateProgressByLessonCompletion(
            @RequestParam String userId,
            @RequestParam String courseId,
            @RequestParam String lessonId,
            @RequestParam String lessonType,
            @RequestParam boolean completed,
            @RequestParam Double lessonWeight) {

        try {
            // Get all enrollments for this user and course
            List<Enrollment> enrollments = enrollmentService.getAllEnrollmentsByUserIdAndCourseId(userId, courseId);
            
            if (enrollments.isEmpty()) {
                // No enrollments found - return error
                return ResponseEntity.ok(new EnrollmentResponse.LessonCompletionResponse(
                        false, "No enrollment found to update", null, lessonId, lessonType, completed, lessonWeight, 0.0));
            } else if (enrollments.size() == 1) {
                // One enrollment found - normal case
                Enrollment enrollment = enrollmentService.updateProgressByLessonCompletion(userId, courseId, lessonId, lessonType, completed, lessonWeight);
                
                // Calculate progress added
                Double progressAdded = completed ? lessonWeight : 0.0;
                String message = completed ? "Lesson completed successfully and progress updated" : "Lesson marked as incomplete";

                return ResponseEntity.ok(new EnrollmentResponse.LessonCompletionResponse(
                        true, message, enrollment, lessonId, lessonType, completed, lessonWeight, progressAdded));
            } else {
                // Multiple enrollments found - update the one with the highest progress
                Enrollment highestProgressEnrollment = enrollments.stream()
                        .max((e1, e2) -> Double.compare(e1.getProgress() != null ? e1.getProgress() : 0.0, 
                                                      e2.getProgress() != null ? e2.getProgress() : 0.0))
                        .orElse(enrollments.get(0));
                
                // Calculate new progress based on lesson completion
                Double currentProgress = highestProgressEnrollment.getProgress() != null ? highestProgressEnrollment.getProgress() : 0.0;
                Double newProgress = completed ? Math.min(100.0, currentProgress + lessonWeight) : currentProgress;
                
                // Update this enrollment directly
                highestProgressEnrollment.setProgress(newProgress);
                highestProgressEnrollment.setLastAccessed(LocalDateTime.now());
                
                // Update status based on progress
                if (newProgress >= 100.0) {
                    highestProgressEnrollment.setStatus("COMPLETED");
                } else if (newProgress > 0.0) {
                    highestProgressEnrollment.setStatus("IN_PROGRESS");
                } else {
                    highestProgressEnrollment.setStatus("ENROLLED");
                }
                
                Enrollment updatedEnrollment = enrollmentService.saveEnrollment(highestProgressEnrollment);
                
                // Calculate progress added
                Double progressAdded = completed ? lessonWeight : 0.0;
                String message = completed ? "Lesson completed successfully and progress updated (multiple enrollments found)" : "Lesson marked as incomplete (multiple enrollments found)";

                return ResponseEntity.ok(new EnrollmentResponse.LessonCompletionResponse(
                        true, message, updatedEnrollment, lessonId, lessonType, completed, lessonWeight, progressAdded));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(new EnrollmentResponse.LessonCompletionResponse(
                    false, "Error updating progress by lesson completion: " + e.getMessage(), null, lessonId, lessonType, completed, lessonWeight, 0.0));
        }
    }

    // Submit feedback for an enrollment
    @PostMapping("/{enrollmentId}/feedback")
    public ResponseEntity<EnrollmentResponse.FeedbackResponse> submitFeedback(
            @PathVariable String enrollmentId,
            @RequestBody FeedbackRequest feedbackRequest) {

        Enrollment enrollment = enrollmentService.submitFeedback(enrollmentId, feedbackRequest.getRating(), feedbackRequest.getFeedbackText());
        return ResponseEntity.ok(new EnrollmentResponse.FeedbackResponse(
                true, "Feedback submitted successfully", enrollment, feedbackRequest.getRating(), feedbackRequest.getFeedbackText(), enrollment.getFeedbackDate()));
    }

    // Update existing feedback
    @PutMapping("/{enrollmentId}/feedback")
    public ResponseEntity<EnrollmentResponse.FeedbackResponse> updateFeedback(
            @PathVariable String enrollmentId,
            @RequestBody FeedbackRequest feedbackRequest) {

        Enrollment enrollment = enrollmentService.updateFeedback(enrollmentId, feedbackRequest.getRating(), feedbackRequest.getFeedbackText());
        return ResponseEntity.ok(new EnrollmentResponse.FeedbackResponse(
                true, "Feedback updated successfully", enrollment, feedbackRequest.getRating(), feedbackRequest.getFeedbackText(), enrollment.getFeedbackDate()));
    }

    // Get feedback for an enrollment
    @GetMapping("/{enrollmentId}/feedback")
    public ResponseEntity<EnrollmentResponse.GetFeedbackResponse> getFeedback(@PathVariable String enrollmentId) {
        Enrollment enrollment = enrollmentService.getFeedback(enrollmentId);
        return ResponseEntity.ok(new EnrollmentResponse.GetFeedbackResponse(
                true, "Feedback retrieved successfully", enrollment));
    }

    // Check if feedback exists for an enrollment
    @GetMapping("/{enrollmentId}/feedback/check")
    public ResponseEntity<EnrollmentResponse.CheckFeedbackResponse> checkFeedback(@PathVariable String enrollmentId) {
        boolean hasFeedback = enrollmentService.hasFeedback(enrollmentId);
        Enrollment enrollment = enrollmentService.getEnrollmentById(enrollmentId);
        String message = hasFeedback ? "Feedback exists for this enrollment" : "No feedback exists for this enrollment";

        return ResponseEntity.ok(new EnrollmentResponse.CheckFeedbackResponse(
                true, message, hasFeedback, enrollment));
    }

    // Delete feedback for an enrollment
    @DeleteMapping("/{enrollmentId}/feedback")
    public ResponseEntity<EnrollmentResponse.DeleteEnrollmentResponse> deleteFeedback(@PathVariable String enrollmentId) {
        enrollmentService.deleteFeedback(enrollmentId);
        return ResponseEntity.ok(new EnrollmentResponse.DeleteEnrollmentResponse(
                true, "Feedback deleted successfully"));
    }

    // Get all enrollments with feedback for a course
    @GetMapping("/course/{courseId}/feedback")
    public ResponseEntity<List<Enrollment>> getEnrollmentsWithFeedback(@PathVariable String courseId) {
        List<Enrollment> enrollments = enrollmentService.getEnrollmentsWithFeedback(courseId);
        return ResponseEntity.ok(enrollments);
    }

    // Get average rating for a course
    @GetMapping("/course/{courseId}/average-rating")
    public ResponseEntity<Double> getAverageRating(@PathVariable String courseId) {
        Double averageRating = enrollmentService.getAverageRating(courseId);
        return ResponseEntity.ok(averageRating);
    }

}