package com.learnsphere.enrollment.service;


import com.learnsphere.enrollment.entity.Enrollment;
import com.learnsphere.enrollment.repository.EnrollmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
public class EnrollmentService {

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    // Simple counter for enrollment IDs
    private final AtomicLong enrollmentCounter = new AtomicLong(1);

    // Check if user is enrolled in a specific course
    public boolean isUserEnrolledInCourse(String userId, String courseId) {
        Optional<Enrollment> enrollment = enrollmentRepository.findByUserIdAndCourseId(userId, courseId);
        return enrollment.isPresent();
    }

    // Create new enrollment
    public Enrollment enrollUserInCourse(String userId, String courseId) {
        // Note: User and Course validation is handled by Gateway Service
        // This service only manages enrollment relationships

        // Check if already enrolled
        List<Enrollment> existingEnrollments = getAllEnrollmentsByUserIdAndCourseId(userId, courseId);
        
        if (!existingEnrollments.isEmpty()) {
            // User is already enrolled, return the existing enrollment
            return existingEnrollments.get(0);
        }

        // Create new enrollment
        Enrollment enrollment = new Enrollment();
        enrollment.setEnrollmentId(generateEnrollmentId());
        enrollment.setUserId(userId);
        enrollment.setCourseId(courseId);
        enrollment.setEnrollmentDate(LocalDateTime.now());
        enrollment.setStatus("ENROLLED");
        enrollment.setLastAccessed(LocalDateTime.now());
        enrollment.setProgress(0.0);

        return enrollmentRepository.save(enrollment);
    }

    // Get all enrollments
    public List<Enrollment> getAllEnrollments() {
        return enrollmentRepository.findAll();
    }
    
    // Get enrollment by enrollmentId
    public Enrollment getEnrollmentById(String enrollmentId) {
        Enrollment enrollment = enrollmentRepository.findByEnrollmentId(enrollmentId);
        if (enrollment == null) {
            throw new RuntimeException("Enrollment not found with ID: " + enrollmentId);
        }
        return enrollment;
    }

    // Get enrollment by userId and courseId
    public Enrollment getEnrollmentByUserIdAndCourseId(String userId, String courseId) {
        Optional<Enrollment> enrollment = enrollmentRepository.findByUserIdAndCourseId(userId, courseId);
        if (enrollment.isEmpty()) {
            throw new RuntimeException("Enrollment not found for user: " + userId + " and course: " + courseId);
        }
        return enrollment.get();
    }
    
    // Get all enrollments by userId and courseId
    public List<Enrollment> getAllEnrollmentsByUserIdAndCourseId(String userId, String courseId) {
        List<Enrollment> enrollments = enrollmentRepository.findAll()
                .stream()
                .filter(e -> e.getUserId().equals(userId) && e.getCourseId().equals(courseId))
                .collect(Collectors.toList());
        return enrollments;
    }
    
    // Save enrollment (helper method for direct updates)
    public Enrollment saveEnrollment(Enrollment enrollment) {
        return enrollmentRepository.save(enrollment);
    }

    // Update enrollment progress
    public Enrollment updateProgress(String userId, String courseId, Double progress) {
        Enrollment enrollment = getEnrollmentByUserIdAndCourseId(userId, courseId);

        // Validate progress (0.0 to 100.0)
        if (progress < 0.0 || progress > 100.0) {
            throw new RuntimeException("Progress must be between 0.0 and 100.0");
        }

        enrollment.setProgress(progress);
        enrollment.setLastAccessed(LocalDateTime.now());

        // Update status based on progress
        if (progress >= 100.0) {
            enrollment.setStatus("COMPLETED");
        } else if (progress > 0.0) {
            enrollment.setStatus("IN_PROGRESS");
        }

        return enrollmentRepository.save(enrollment);
    }

    public long countEnrollmentsForCourse(String courseId) {
        try {
            return enrollmentRepository.countByCourseId(courseId);
        } catch (Exception e) {
            return 0L;
        }
    }

    // Update progress based on checkbox completion (for course dashboard)
    public Enrollment updateProgressByCheckbox(String userId, String courseId, int completedCheckboxes, int totalCheckboxes) {
        Enrollment enrollment = getEnrollmentByUserIdAndCourseId(userId, courseId);

        // Validate inputs
        if (completedCheckboxes < 0 || totalCheckboxes <= 0) {
            throw new RuntimeException("Invalid checkbox counts");
        }
        if (completedCheckboxes > totalCheckboxes) {
            throw new RuntimeException("Completed checkboxes cannot exceed total checkboxes");
        }

        // Calculate progress percentage
        Double progress = (double) (completedCheckboxes * 100) / totalCheckboxes;

        enrollment.setProgress(progress);
        enrollment.setLastAccessed(LocalDateTime.now());

        // Update status based on progress
        if (progress >= 100.0) {
            enrollment.setStatus("COMPLETED");
        } else if (progress > 0.0) {
            enrollment.setStatus("IN_PROGRESS");
        } else {
            enrollment.setStatus("ENROLLED");
        }

        return enrollmentRepository.save(enrollment);
    }

    // Update progress based on test completion
    public Enrollment updateProgressByTestCompletion(String userId, String courseId, String testId, boolean passed, Double testWeight) {
        Enrollment enrollment = getEnrollmentByUserIdAndCourseId(userId, courseId);

        // Validate test weight (0.0 to 100.0)
        if (testWeight < 0.0 || testWeight > 100.0) {
            throw new RuntimeException("Test weight must be between 0.0 and 100.0");
        }

        // Calculate new progress based on test completion
        Double currentProgress = enrollment.getProgress();
        Double newProgress;

        if (passed) {
            // If test is passed, add the test weight to progress
            newProgress = Math.min(100.0, currentProgress + testWeight);
        } else {
            // If test is failed, no progress is added
            newProgress = currentProgress;
        }

        enrollment.setProgress(newProgress);
        enrollment.setLastAccessed(LocalDateTime.now());

        // Update status based on progress
        if (newProgress >= 100.0) {
            enrollment.setStatus("COMPLETED");
        } else if (newProgress > 0.0) {
            enrollment.setStatus("IN_PROGRESS");
        } else {
            enrollment.setStatus("ENROLLED");
        }

        return enrollmentRepository.save(enrollment);
    }

    // Update progress based on lesson completion (including tests, assignments, etc.)
    public Enrollment updateProgressByLessonCompletion(String userId, String courseId, String lessonId, String lessonType, boolean completed, Double lessonWeight) {
        Enrollment enrollment = getEnrollmentByUserIdAndCourseId(userId, courseId);

        // Validate lesson weight (0.0 to 100.0)
        if (lessonWeight < 0.0 || lessonWeight > 100.0) {
            throw new RuntimeException("Lesson weight must be between 0.0 and 100.0");
        }

        // Calculate new progress based on lesson completion
        Double currentProgress = enrollment.getProgress();
        Double newProgress;

        if (completed) {
            // If lesson is completed, add the lesson weight to progress
            newProgress = Math.min(100.0, currentProgress + lessonWeight);
        } else {
            // If lesson is not completed, no progress is added
            newProgress = currentProgress;
        }

        enrollment.setProgress(newProgress);
        enrollment.setLastAccessed(LocalDateTime.now());

        // Update status based on progress
        if (newProgress >= 100.0) {
            enrollment.setStatus("COMPLETED");
        } else if (newProgress > 0.0) {
            enrollment.setStatus("IN_PROGRESS");
        } else {
            enrollment.setStatus("ENROLLED");
        }

        return enrollmentRepository.save(enrollment);
    }

    // Get all enrollments for a user (using enrollmentId to find user)
    public List<Enrollment> getAllEnrollmentsForUser(String userId) {
        return enrollmentRepository.findByUserId(userId);
    }

    // Get all enrollments for a specific course
    public List<Enrollment> getAllEnrollmentsForCourse(String courseId) {
        return enrollmentRepository.findByCourseId(courseId);
    }

    // Delete enrollment (unenroll)
    public void deleteEnrollment(String enrollmentId) {
        Enrollment enrollment = getEnrollmentById(enrollmentId);
        enrollmentRepository.delete(enrollment);
    }

    // Submit feedback for an enrollment
    public Enrollment submitFeedback(String enrollmentId, Integer rating, String feedbackText) {
        Enrollment enrollment = getEnrollmentById(enrollmentId);

        // Validate rating (1-5 stars)
        if (rating == null || rating < 1 || rating > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }

        // Validate feedback text
        if (feedbackText == null || feedbackText.trim().isEmpty()) {
            throw new RuntimeException("Feedback text cannot be empty");
        }

        // Check if feedback already exists
        if (enrollment.getHasFeedback() != null && enrollment.getHasFeedback()) {
            throw new RuntimeException("Feedback already exists for this enrollment");
        }

        // Set feedback fields
        enrollment.setRating(rating);
        enrollment.setFeedbackText(feedbackText.trim());
        enrollment.setFeedbackDate(LocalDateTime.now());
        enrollment.setHasFeedback(true);

        return enrollmentRepository.save(enrollment);
    }

    // Update existing feedback
    public Enrollment updateFeedback(String enrollmentId, Integer rating, String feedbackText) {
        Enrollment enrollment = getEnrollmentById(enrollmentId);

        // Validate rating (1-5 stars)
        if (rating == null || rating < 1 || rating > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }

        // Validate feedback text
        if (feedbackText == null || feedbackText.trim().isEmpty()) {
            throw new RuntimeException("Feedback text cannot be empty");
        }

        // Check if feedback exists
        if (enrollment.getHasFeedback() == null || !enrollment.getHasFeedback()) {
            throw new RuntimeException("No feedback exists for this enrollment. Use submitFeedback instead.");
        }

        // Update feedback fields
        enrollment.setRating(rating);
        enrollment.setFeedbackText(feedbackText.trim());
        enrollment.setFeedbackDate(LocalDateTime.now());

        return enrollmentRepository.save(enrollment);
    }

    // Get feedback for an enrollment
    public Enrollment getFeedback(String enrollmentId) {
        Enrollment enrollment = getEnrollmentById(enrollmentId);

        if (enrollment.getHasFeedback() == null || !enrollment.getHasFeedback()) {
            throw new RuntimeException("No feedback found for this enrollment");
        }

        return enrollment;
    }

    // Check if feedback exists for an enrollment
    public boolean hasFeedback(String enrollmentId) {
        Enrollment enrollment = getEnrollmentById(enrollmentId);
        return enrollment.getHasFeedback() != null && enrollment.getHasFeedback();
    }

    // Delete feedback for an enrollment
    public Enrollment deleteFeedback(String enrollmentId) {
        Enrollment enrollment = getEnrollmentById(enrollmentId);

        if (enrollment.getHasFeedback() == null || !enrollment.getHasFeedback()) {
            throw new RuntimeException("No feedback exists for this enrollment");
        }

        // Clear feedback fields
        enrollment.setRating(null);
        enrollment.setFeedbackText(null);
        enrollment.setFeedbackDate(null);
        enrollment.setHasFeedback(false);

        return enrollmentRepository.save(enrollment);
    }

    // Get all enrollments with feedback for a course
    public List<Enrollment> getEnrollmentsWithFeedback(String courseId) {
        List<Enrollment> enrollments = getAllEnrollmentsForCourse(courseId);
        return enrollments.stream()
                .filter(enrollment -> enrollment.getHasFeedback() != null && enrollment.getHasFeedback())
                .toList();
    }

    // Get average rating for a course
    public Double getAverageRating(String courseId) {
        List<Enrollment> enrollmentsWithFeedback = getEnrollmentsWithFeedback(courseId);

        if (enrollmentsWithFeedback.isEmpty()) {
            return 0.0;
        }

        double totalRating = enrollmentsWithFeedback.stream()
                .mapToInt(enrollment -> enrollment.getRating())
                .sum();

        return totalRating / (double) enrollmentsWithFeedback.size();
    }

    // Generate simple enrollment ID
    private String generateEnrollmentId() {
        return String.valueOf(enrollmentCounter.getAndIncrement());
    }
}
