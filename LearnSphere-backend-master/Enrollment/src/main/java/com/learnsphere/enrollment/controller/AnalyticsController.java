package com.learnsphere.enrollment.controller;

import com.learnsphere.enrollment.entity.Enrollment;
import com.learnsphere.enrollment.service.EnrollmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("api/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    @Autowired
    private EnrollmentService enrollmentService;

    @GetMapping("/metrics")
    public ResponseEntity<Map<String, Object>> getAnalyticsMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        
        // Get all enrollments
        List<Enrollment> allEnrollments = enrollmentService.getAllEnrollments();
        
        // Calculate total enrollments
        int totalEnrollments = allEnrollments.size();
        metrics.put("totalEnrollments", totalEnrollments);
        
        // Calculate course completion rate
        double completionRate = 0.0;
        if (!allEnrollments.isEmpty()) {
            long completedCourses = allEnrollments.stream()
                    .filter(e -> "COMPLETED".equals(e.getStatus()))
                    .count();
            completionRate = (double) completedCourses / totalEnrollments * 100;
        }
        metrics.put("courseCompletionRate", completionRate);
        
        // Calculate active courses (unique course IDs)
        long activeCourses = allEnrollments.stream()
                .map(Enrollment::getCourseId)
                .distinct()
                .count();
        metrics.put("activeCourses", activeCourses);
        
        // Add trend data (mock data for now)
        metrics.put("enrollmentTrend", 5.2);
        metrics.put("completionTrend", 3.7);
        metrics.put("activeCoursesTrend", 2.1);
        metrics.put("studyTimeTrend", 1.5);
        
        return ResponseEntity.ok(metrics);
    }

    @GetMapping("/enrollments/total")
    public ResponseEntity<Integer> getTotalEnrollments() {
        List<Enrollment> allEnrollments = enrollmentService.getAllEnrollments();
        return ResponseEntity.ok(allEnrollments.size());
    }

    @GetMapping("/completion/rate")
    public ResponseEntity<Double> getCourseCompletionRate() {
        List<Enrollment> allEnrollments = enrollmentService.getAllEnrollments();
        double completionRate = 0.0;
        if (!allEnrollments.isEmpty()) {
            long completedCourses = allEnrollments.stream()
                    .filter(e -> "COMPLETED".equals(e.getStatus()))
                    .count();
            completionRate = (double) completedCourses / allEnrollments.size() * 100;
        }
        return ResponseEntity.ok(completionRate);
    }

    @GetMapping("/courses/active")
    public ResponseEntity<Long> getActiveCourses() {
        List<Enrollment> allEnrollments = enrollmentService.getAllEnrollments();
        long activeCourses = allEnrollments.stream()
                .map(Enrollment::getCourseId)
                .distinct()
                .count();
        return ResponseEntity.ok(activeCourses);
    }

    @PostMapping("/enrollments/update/{courseId}")
    public ResponseEntity<String> updateEnrollmentMetrics(@PathVariable String courseId) {
        // This would typically update some analytics data when a new enrollment is created
        // For now, just return a success message
        return ResponseEntity.ok("Enrollment metrics updated successfully");
    }

    @PostMapping("/completion/update/{courseId}")
    public ResponseEntity<String> updateCompletionMetrics(@PathVariable String courseId) {
        // This would typically update some analytics data when a course is completed
        // For now, just return a success message
        return ResponseEntity.ok("Completion metrics updated successfully");
    }

    @GetMapping("/course-performance")
    public ResponseEntity<Map<String, Object>> getCoursePerformanceMetrics() {
        Map<String, Object> performanceMetrics = new HashMap<>();
        
        List<Enrollment> allEnrollments = enrollmentService.getAllEnrollments();
        
        // Calculate average completion rate
        double avgCompletionRate = 0.0;
        if (!allEnrollments.isEmpty()) {
            avgCompletionRate = allEnrollments.stream()
                    .mapToDouble(e -> e.getProgress() != null ? e.getProgress() : 0.0)
                    .average()
                    .orElse(0.0);
        }
        performanceMetrics.put("avgCompletionRate", avgCompletionRate);
        
        // Calculate average course rating
        double avgCourseRating = 0.0;
        long ratingCount = allEnrollments.stream()
                .filter(e -> e.getRating() != null && e.getRating() > 0)
                .count();
        if (ratingCount > 0) {
            avgCourseRating = allEnrollments.stream()
                    .filter(e -> e.getRating() != null && e.getRating() > 0)
                    .mapToInt(Enrollment::getRating)
                    .average()
                    .orElse(0.0);
        }
        performanceMetrics.put("avgCourseRating", avgCourseRating);
        
        // Count high performing courses (mock data)
        performanceMetrics.put("highPerformingCourses", 3);
        
        // Count courses needing improvement (mock data)
        performanceMetrics.put("needsImprovementCourses", 2);
        
        // Generate course details
        Map<String, Map<String, Object>> courseStats = new HashMap<>();
        
        // Group enrollments by course ID
        Map<String, List<Enrollment>> enrollmentsByCourse = allEnrollments.stream()
                .collect(Collectors.groupingBy(Enrollment::getCourseId));
        
        // Calculate stats for each course
        for (Map.Entry<String, List<Enrollment>> entry : enrollmentsByCourse.entrySet()) {
            String courseId = entry.getKey();
            List<Enrollment> courseEnrollments = entry.getValue();
            
            Map<String, Object> stats = new HashMap<>();
            stats.put("courseName", "Course " + courseId.substring(0, Math.min(courseId.length(), 5)));
            stats.put("enrollments", courseEnrollments.size());
            
            // Calculate completion rate
            double courseCompletionRate = courseEnrollments.stream()
                    .mapToDouble(e -> e.getProgress() != null ? e.getProgress() : 0.0)
                    .average()
                    .orElse(0.0);
            stats.put("completionRate", courseCompletionRate);
            
            // Calculate average rating
            double courseRating = courseEnrollments.stream()
                    .filter(e -> e.getRating() != null && e.getRating() > 0)
                    .mapToInt(Enrollment::getRating)
                    .average()
                    .orElse(0.0);
            stats.put("rating", courseRating);
            
            courseStats.put(courseId, stats);
        }
        
        // Convert to list for frontend
        List<Map<String, Object>> courseDetails = courseStats.values().stream()
                .collect(Collectors.toList());
        
        performanceMetrics.put("courseDetails", courseDetails);
        
        return ResponseEntity.ok(performanceMetrics);
    }

    @GetMapping("/course-rating/average")
    public ResponseEntity<Double> getAverageCourseRating() {
        List<Enrollment> allEnrollments = enrollmentService.getAllEnrollments();
        double avgRating = 0.0;
        long ratingCount = allEnrollments.stream()
                .filter(e -> e.getRating() != null && e.getRating() > 0)
                .count();
        if (ratingCount > 0) {
            avgRating = allEnrollments.stream()
                    .filter(e -> e.getRating() != null && e.getRating() > 0)
                    .mapToInt(Enrollment::getRating)
                    .average()
                    .orElse(0.0);
        }
        return ResponseEntity.ok(avgRating);
    }

    @GetMapping("/courses/high-performing")
    public ResponseEntity<Integer> getHighPerformingCourses() {
        // Mock data for now
        return ResponseEntity.ok(3);
    }

    @GetMapping("/courses/needs-improvement")
    public ResponseEntity<Integer> getCoursesNeedingImprovement() {
        // Mock data for now
        return ResponseEntity.ok(2);
    }

    @PostMapping("/course-rating/update/{courseId}")
    public ResponseEntity<String> updateCourseRating(@PathVariable String courseId, @RequestParam Integer rating) {
        // This would typically update analytics data when a course rating changes
        // For now, just return a success message
        return ResponseEntity.ok("Course rating updated successfully");
    }

    @GetMapping("/courses/top-performing")
    public ResponseEntity<List<Map<String, Object>>> getTopPerformingCourses(@RequestParam(defaultValue = "5") int limit) {
        List<Enrollment> allEnrollments = enrollmentService.getAllEnrollments();
        
        // Group enrollments by course ID
        Map<String, List<Enrollment>> enrollmentsByCourse = allEnrollments.stream()
                .collect(Collectors.groupingBy(Enrollment::getCourseId));
        
        // Calculate stats for each course
        List<Map<String, Object>> topCourses = enrollmentsByCourse.entrySet().stream()
                .map(entry -> {
                    String courseId = entry.getKey();
                    List<Enrollment> courseEnrollments = entry.getValue();
                    
                    Map<String, Object> stats = new HashMap<>();
                    stats.put("courseId", courseId);
                    stats.put("courseName", "Course " + courseId.substring(0, Math.min(courseId.length(), 5)));
                    stats.put("enrollments", courseEnrollments.size());
                    
                    // Calculate completion rate
                    double courseCompletionRate = courseEnrollments.stream()
                            .mapToDouble(e -> e.getProgress() != null ? e.getProgress() : 0.0)
                            .average()
                            .orElse(0.0);
                    stats.put("completionRate", courseCompletionRate);
                    
                    // Calculate average rating
                    double courseRating = courseEnrollments.stream()
                            .filter(e -> e.getRating() != null && e.getRating() > 0)
                            .mapToInt(Enrollment::getRating)
                            .average()
                            .orElse(0.0);
                    stats.put("rating", courseRating);
                    
                    return stats;
                })
                .sorted((a, b) -> {
                    // Sort by enrollments (descending)
                    return Integer.compare((int) b.get("enrollments"), (int) a.get("enrollments"));
                })
                .limit(limit)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(topCourses);
    }
}