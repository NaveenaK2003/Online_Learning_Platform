package com.example.course_service.Admin_course_service.controller;

import com.example.course_service.Admin_course_service.model.Course;
import com.example.course_service.Admin_course_service.service.CourseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;
import java.util.logging.Logger;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "false")
@RequestMapping("/admin/courses")
public class AdminCourseController {

    private final CourseService courseService;
    private static final Logger logger = Logger.getLogger(AdminCourseController.class.getName());

    @Autowired
    public AdminCourseController(CourseService courseService) {
        this.courseService = courseService;
    }
    


    @GetMapping
    public ResponseEntity<List<Course>> getAllCourses() {
        logger.info("Received request to get all courses");
        List<Course> courses = courseService.getAllCourses();
        logger.info("Returning " + courses.size() + " courses");
        return new ResponseEntity<>(courses, HttpStatus.OK);
    }
    
    @GetMapping("/templates")
    public ResponseEntity<List<Course>> getCourseTemplates() {
        logger.info("Received request to get course templates");
        // Create a list of course templates with default values
        List<Course> templates = courseService.getEmptyCourseTemplates();
        logger.info("Returning " + templates.size() + " course templates");
        return new ResponseEntity<>(templates, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Course> getCourseById(@PathVariable String id) {
        logger.info("Received request to get course by ID: " + id);
        Course course = courseService.getCourseById(id);
        logger.info("Returning course: " + (course != null ? course.getCourseName() : "null"));
        return new ResponseEntity<>(course, HttpStatus.OK);
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<Course>> getCoursesByCategory(@PathVariable String category) {
        logger.info("Received request to get courses by category: " + category);
        List<Course> courses = courseService.getCoursesByCategory(category);
        logger.info("Returning " + courses.size() + " courses for category: " + category);
        return new ResponseEntity<>(courses, HttpStatus.OK);
    }

    @GetMapping("/instructor/{instructorId}")
    public ResponseEntity<List<Course>> getCoursesByInstructorId(@PathVariable int instructorId) {
        logger.info("Received request to get courses by instructor ID: " + instructorId);
        List<Course> courses = courseService.getCoursesByInstructorId(instructorId);
        logger.info("Returning " + courses.size() + " courses for instructor ID: " + instructorId);
        return new ResponseEntity<>(courses, HttpStatus.OK);
    }
}