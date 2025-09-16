package com.learnsphere.enrollment.dto;

import com.learnsphere.enrollment.entity.Enrollment;
import java.time.LocalDateTime;
import java.util.List;

public class EnrollmentResponse {

    // Check enrollment response
    public static class CheckEnrollmentResponse {
        private boolean success;
        private String message;
        private boolean enrolled;

        public CheckEnrollmentResponse(boolean success, String message, boolean enrolled) {
            this.success = success;
            this.message = message;
            this.enrolled = enrolled;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public boolean isEnrolled() { return enrolled; }
        public void setEnrolled(boolean enrolled) { this.enrolled = enrolled; }
    }

    // Create enrollment response
    public static class CreateEnrollmentResponse {
        private boolean success;
        private String message;
        private String enrollmentId;
        private Enrollment enrollment;

        public CreateEnrollmentResponse(boolean success, String message, String enrollmentId, Enrollment enrollment) {
            this.success = success;
            this.message = message;
            this.enrollmentId = enrollmentId;
            this.enrollment = enrollment;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getEnrollmentId() { return enrollmentId; }
        public void setEnrollmentId(String enrollmentId) { this.enrollmentId = enrollmentId; }
        public Enrollment getEnrollment() { return enrollment; }
        public void setEnrollment(Enrollment enrollment) { this.enrollment = enrollment; }
    }

    // Get enrollments response
    public static class GetEnrollmentsResponse {
        private boolean success;
        private List<Enrollment> enrollments;

        public GetEnrollmentsResponse(boolean success, List<Enrollment> enrollments) {
            this.success = success;
            this.enrollments = enrollments;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public List<Enrollment> getEnrollments() { return enrollments; }
        public void setEnrollments(List<Enrollment> enrollments) { this.enrollments = enrollments; }
    }

    // Delete enrollment response
    public static class DeleteEnrollmentResponse {
        private boolean success;
        private String message;

        public DeleteEnrollmentResponse(boolean success, String message) {
            this.success = success;
            this.message = message;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    // Get progress response
    public static class GetProgressResponse {
        private boolean success;
        private String message;
        private Enrollment enrollment;

        public GetProgressResponse(boolean success, String message, Enrollment enrollment) {
            this.success = success;
            this.message = message;
            this.enrollment = enrollment;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public Enrollment getEnrollment() { return enrollment; }
        public void setEnrollment(Enrollment enrollment) { this.enrollment = enrollment; }
    }

    // Update progress response
    public static class UpdateProgressResponse {
        private boolean success;
        private String message;
        private Enrollment enrollment;

        public UpdateProgressResponse(boolean success, String message, Enrollment enrollment) {
            this.success = success;
            this.message = message;
            this.enrollment = enrollment;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public Enrollment getEnrollment() { return enrollment; }
        public void setEnrollment(Enrollment enrollment) { this.enrollment = enrollment; }
    }

    // Test completion response
    public static class TestCompletionResponse {
        private boolean success;
        private String message;
        private Enrollment enrollment;
        private String testId;
        private boolean passed;
        private Double testWeight;
        private Double progressAdded;

        public TestCompletionResponse(boolean success, String message, Enrollment enrollment, String testId, boolean passed, Double testWeight, Double progressAdded) {
            this.success = success;
            this.message = message;
            this.enrollment = enrollment;
            this.testId = testId;
            this.passed = passed;
            this.testWeight = testWeight;
            this.progressAdded = progressAdded;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public Enrollment getEnrollment() { return enrollment; }
        public void setEnrollment(Enrollment enrollment) { this.enrollment = enrollment; }
        public String getTestId() { return testId; }
        public void setTestId(String testId) { this.testId = testId; }
        public boolean isPassed() { return passed; }
        public void setPassed(boolean passed) { this.passed = passed; }
        public Double getTestWeight() { return testWeight; }
        public void setTestWeight(Double testWeight) { this.testWeight = testWeight; }
        public Double getProgressAdded() { return progressAdded; }
        public void setProgressAdded(Double progressAdded) { this.progressAdded = progressAdded; }
    }

    // Lesson completion response
    public static class LessonCompletionResponse {
        private boolean success;
        private String message;
        private Enrollment enrollment;
        private String lessonId;
        private String lessonType;
        private boolean completed;
        private Double lessonWeight;
        private Double progressAdded;

        public LessonCompletionResponse(boolean success, String message, Enrollment enrollment, String lessonId, String lessonType, boolean completed, Double lessonWeight, Double progressAdded) {
            this.success = success;
            this.message = message;
            this.enrollment = enrollment;
            this.lessonId = lessonId;
            this.lessonType = lessonType;
            this.completed = completed;
            this.lessonWeight = lessonWeight;
            this.progressAdded = progressAdded;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public Enrollment getEnrollment() { return enrollment; }
        public void setEnrollment(Enrollment enrollment) { this.enrollment = enrollment; }
        public String getLessonId() { return lessonId; }
        public void setLessonId(String lessonId) { this.lessonId = lessonId; }
        public String getLessonType() { return lessonType; }
        public void setLessonType(String lessonType) { this.lessonType = lessonType; }
        public boolean isCompleted() { return completed; }
        public void setCompleted(boolean completed) { this.completed = completed; }
        public Double getLessonWeight() { return lessonWeight; }
        public void setLessonWeight(Double lessonWeight) { this.lessonWeight = lessonWeight; }
        public Double getProgressAdded() { return progressAdded; }
        public void setProgressAdded(Double progressAdded) { this.progressAdded = progressAdded; }
    }

    // Feedback response
    public static class FeedbackResponse {
        private boolean success;
        private String message;
        private Enrollment enrollment;
        private Integer rating;
        private String feedbackText;
        private LocalDateTime feedbackDate;

        public FeedbackResponse(boolean success, String message, Enrollment enrollment, Integer rating, String feedbackText, LocalDateTime feedbackDate) {
            this.success = success;
            this.message = message;
            this.enrollment = enrollment;
            this.rating = rating;
            this.feedbackText = feedbackText;
            this.feedbackDate = feedbackDate;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public Enrollment getEnrollment() { return enrollment; }
        public void setEnrollment(Enrollment enrollment) { this.enrollment = enrollment; }
        public Integer getRating() { return rating; }
        public void setRating(Integer rating) { this.rating = rating; }
        public String getFeedbackText() { return feedbackText; }
        public void setFeedbackText(String feedbackText) { this.feedbackText = feedbackText; }
        public LocalDateTime getFeedbackDate() { return feedbackDate; }
        public void setFeedbackDate(LocalDateTime feedbackDate) { this.feedbackDate = feedbackDate; }
    }

    // Get feedback response
    public static class GetFeedbackResponse {
        private boolean success;
        private String message;
        private Enrollment enrollment;

        public GetFeedbackResponse(boolean success, String message, Enrollment enrollment) {
            this.success = success;
            this.message = message;
            this.enrollment = enrollment;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public Enrollment getEnrollment() { return enrollment; }
        public void setEnrollment(Enrollment enrollment) { this.enrollment = enrollment; }
    }

    // Check feedback response
    public static class CheckFeedbackResponse {
        private boolean success;
        private String message;
        private boolean hasFeedback;
        private Enrollment enrollment;

        public CheckFeedbackResponse(boolean success, String message, boolean hasFeedback, Enrollment enrollment) {
            this.success = success;
            this.message = message;
            this.hasFeedback = hasFeedback;
            this.enrollment = enrollment;
        }

        // Getters and setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public boolean isHasFeedback() { return hasFeedback; }
        public void setHasFeedback(boolean hasFeedback) { this.hasFeedback = hasFeedback; }
        public Enrollment getEnrollment() { return enrollment; }
        public void setEnrollment(Enrollment enrollment) { this.enrollment = enrollment; }
    }
}
