package com.learnsphere.course.controller;

import com.learnsphere.course.dto.*;
import com.learnsphere.course.service.InstructorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/instructor/courses")
public class InstructorController {

    @Autowired
    private InstructorService instructorService;

    // 1. Course data (GET /api/v1/instructor/course/{courseId})
    @GetMapping("/{courseId}")
    public ResponseEntity<InstructorCourseResponse> getCourseData(@PathVariable String courseId) {
        try {
            System.out.println("Received request for courseId: " + courseId);

            // Validate courseId
            if (courseId == null || courseId.trim().isEmpty()) {
                System.out.println("Invalid courseId provided");
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }

            InstructorCourseResponse courseData = instructorService.getInstructorCourseData(courseId);
            System.out.println("Successfully retrieved course data for: " + courseId);
            return new ResponseEntity<>(courseData, HttpStatus.OK);

        } catch (RuntimeException e) {
            System.err.println("Runtime error for courseId " + courseId + ": " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            System.err.println("Unexpected error for courseId " + courseId + ": " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // 2. Students (GET /api/v1/instructor/course/{courseId}/students)
    @GetMapping("/{courseId}/students")
    public ResponseEntity<List<InstructorStudentResponse>> getCourseStudents(@PathVariable String courseId) {
        try {
            System.out.println("Fetching students for courseId: " + courseId);

            if (courseId == null || courseId.trim().isEmpty()) {
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }

            List<InstructorStudentResponse> students = instructorService.getCourseStudents(courseId);
            return new ResponseEntity<>(students, HttpStatus.OK);
        } catch (RuntimeException e) {
            System.err.println("Runtime error fetching students: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            System.err.println("Unexpected error fetching students: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // 3. Assignments (GET /api/v1/instructor/course/{courseId}/assignments)
    @GetMapping("/{courseId}/assignments")
    public ResponseEntity<List<InstructorAssignmentResponse>> getCourseAssignments(@PathVariable String courseId) {
        try {
            System.out.println("Fetching assignments for courseId: " + courseId);

            if (courseId == null || courseId.trim().isEmpty()) {
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }

            List<InstructorAssignmentResponse> assignments = instructorService.getCourseAssignments(courseId);
            return new ResponseEntity<>(assignments, HttpStatus.OK);
        } catch (RuntimeException e) {
            System.err.println("Runtime error fetching assignments: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            System.err.println("Unexpected error fetching assignments: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // 4. Export (GET /api/v1/instructor/course/{courseId}/export)
    @GetMapping("/{courseId}/export")
    public ResponseEntity<Resource> exportCourseData(@PathVariable String courseId) {
        try {
            System.out.println("Exporting data for courseId: " + courseId);

            if (courseId == null || courseId.trim().isEmpty()) {
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }

            Resource resource = instructorService.exportCourseData(courseId);

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType("text/csv"))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"course_" + courseId + "_export.csv\"")
                    .body(resource);
        } catch (RuntimeException e) {
            System.err.println("Runtime error exporting data: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            System.err.println("Unexpected error exporting data: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
