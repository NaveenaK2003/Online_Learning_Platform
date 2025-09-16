package com.learnsphere.course.dto;



import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
@Data
@NoArgsConstructor
@AllArgsConstructor
public class InstructorCourseResponse {
    private String courseId;
    private String courseName;
    private String status;
    private long totalEnrolledStudents;
    private double completionRate;
    private double averageRating;
    private int totalReviews;
    private int totalSessions;
    private String totalHours;
    private int totalContent;
    private String last7DaysStudents;
    private String last7DaysCompletionRate;
    private List<CourseModule> modules;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CourseModule {
        private String moduleId;
        private String moduleTitle;
        private String moduleDescription;
        private List<CourseContent> contents;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CourseContent {
        private String contentId;
        private String title;
        private String type; // video, assignment, quiz
        private String duration;
        private String description;
        private String url;
    }
}