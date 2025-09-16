package com.learnsphere.course.controller;

import com.learnsphere.course.entity.Course;
import com.learnsphere.course.service.CourseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/v1/courses")
public class CourseController {

    private final CourseService courseService;

    @Autowired
    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    //                                GET METHOD

    // Get all courses (with pagination)
    @GetMapping
    public ResponseEntity<Page<Course>> getCourses(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        String status = "approved";
        return new ResponseEntity<>(courseService.getCourses(page, size, status), HttpStatus.OK);
    }

    @GetMapping("/getCourseWithOutStatus")
    public ResponseEntity<Page<Course>> getCoursesWithoutStatus(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {

        return new ResponseEntity<>(courseService.getCoursesWithoutStatus(page, size), HttpStatus.OK);
    }

    // Get total number of courses by status
    @GetMapping("/count")
    public ResponseEntity<Long> getTotalCourses(@RequestParam(required = false) String status) {
        long count = courseService.getCourseCount(status);
        return new ResponseEntity<>(count, HttpStatus.OK);
    }

    // Get total number of courses by instructor ID
    @GetMapping("/{instructorId}/count")
    public ResponseEntity<Long> getTotalCoursesByInstructorId(
            @PathVariable Long instructorId,
            @RequestParam(required = false) String status) {
        long count = courseService.getCourseCountByInstructorId(instructorId, status);
        return new ResponseEntity<>(count, HttpStatus.OK);
    }

    // Get course by ID
    @GetMapping("/{courseId}")
    public ResponseEntity<Course> getCourseById(@PathVariable String courseId) {
        return new ResponseEntity<>(courseService.getCourseById(courseId), HttpStatus.OK);
    }

    // Get course by Name
    @GetMapping("/name/{courseName}")
    public ResponseEntity<Course> getCourseByName(@PathVariable String courseName) {
        return new ResponseEntity<>(courseService.findCourseByName(courseName), HttpStatus.OK);
    }

    // Get all courses by instructor ID
    @GetMapping("/instructor/{instructorId}")
    public ResponseEntity<List<Course>> getCourseByInstructorId(@PathVariable Long instructorId) {
        return new ResponseEntity<>(courseService.findCoursesByInstructorId(instructorId), HttpStatus.OK);
    }

    // Get only course names by instructor ID
    @GetMapping("/instructor/{instructorId}/names")
    public ResponseEntity<List<String>> getCourseNameByInstructorId(@PathVariable Long instructorId) {
        return new ResponseEntity<>(courseService.findCourseNamesByInstructorId(instructorId), HttpStatus.OK);
    }

    // Get only the course name by the course ID
    @GetMapping("{courseId}/name")
    public ResponseEntity<String> getCourseNameByCourseId(@PathVariable String courseId) {
        return new ResponseEntity<>(courseService.findCourseNameById(courseId), HttpStatus.OK);
    }

    // Get all course ratings
    @GetMapping("/ratings")
    public ResponseEntity<List<Float>> getAllCourseRatings() {
        return new ResponseEntity<>(courseService.getAllCourseRating(), HttpStatus.OK);
    }

    // Get instructor overall stats (course count & student count)
    @GetMapping("/instructor/{instructorId}/stats")
    public ResponseEntity<Map<String,Object>> getInstructorStats(@PathVariable Long instructorId) {
        return new ResponseEntity<>(courseService.getInstructorOverallCourseCountAndStudentCount(instructorId), HttpStatus.OK);
    }

    // Get top performing course
    @GetMapping("/top-performing/courses")
    public ResponseEntity<Course> getTopPerformingCourse() {
        Course topCourse = courseService.getTopPerformingCourse();
        return new ResponseEntity<>(topCourse, HttpStatus.OK);
    }

    //                                POST METHOD

    // Create a single course
    @PostMapping
    public ResponseEntity<Course> createCourse(@RequestBody Course course) {
        return new ResponseEntity<>(courseService.createCourse(course), HttpStatus.CREATED);
    }

    // Bulk upload courses (for testing purpose)
    @PostMapping("/bulk")
    public ResponseEntity<List<Course>> bulkUploadCourses(@RequestBody List<Course> courses) {
        List<Course> savedCourses = new ArrayList<>();
        for (Course course : courses) {
            savedCourses.add(courseService.createCourse(course));
        }
        return new ResponseEntity<>(savedCourses, HttpStatus.CREATED);
    }

    //                                PUT METHOD

    // Full update (replace course)
    @PutMapping("/{courseId}")
    public ResponseEntity<Course> updateCourse(@PathVariable String courseId, @RequestBody Course course) {
        return new ResponseEntity<>(courseService.updateCourse(courseId, course), HttpStatus.OK);
    }

    //                                PATCH METHOD

    // Update course status
    @PatchMapping("/{courseId}/status")
    public ResponseEntity<Course> updateCourseStatus(@PathVariable String courseId, @RequestBody String status) {
        return new ResponseEntity<>(courseService.updateCourseStatus(courseId, status), HttpStatus.OK);
    }

    // Update course rating
    @PatchMapping("/{courseId}/rating")
    public ResponseEntity<Course> updateCourseRating(@PathVariable String courseId, @RequestBody Float rating) {
        return new ResponseEntity<>(courseService.updateCourseRating(courseId, rating), HttpStatus.OK);
    }

    //                                DELETE METHOD

    // Delete course by ID
    @DeleteMapping("/{id}")
    public ResponseEntity<Course> deleteCourse(@PathVariable String id) {
        return new ResponseEntity<>(courseService.deleteCourse(id), HttpStatus.OK);
    }
}