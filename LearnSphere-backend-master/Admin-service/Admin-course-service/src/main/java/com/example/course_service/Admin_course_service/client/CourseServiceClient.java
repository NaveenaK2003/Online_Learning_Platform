package com.example.course_service.Admin_course_service.client;

import com.example.course_service.Admin_course_service.model.Course;
import com.example.course_service.Admin_course_service.model.PageResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "COURSE-SERVICE")
public interface CourseServiceClient {



    /**
     * Get all courses with pagination
     * The Course service returns a Page object with content field containing the courses
     */
    @GetMapping("/api/v1/courses")
    PageResponse<Course> getAllCourses(
        @RequestParam(value = "page", defaultValue = "0") int page,
        @RequestParam(value = "size", defaultValue = "100") int size);
    
    @GetMapping("/api/v1/courses/{id}")
    Course getCourseById(@PathVariable("id") Long id);
    
    // Since there's no dedicated endpoint for category filtering in the CourseController,
    // we'll use the main courses endpoint and filter the results in the service layer
    @GetMapping("/api/v1/courses")
    PageResponse<Course> getAllCoursesForCategoryFiltering(
        @RequestParam(value = "page", defaultValue = "0") int page,
        @RequestParam(value = "size", defaultValue = "100") int size);
    
    @GetMapping("/api/v1/courses/instructor/{instructorId}")
    List<Course> getCoursesByInstructorId(@PathVariable("instructorId") Long instructorId);
}