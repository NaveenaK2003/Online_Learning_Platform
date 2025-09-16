package com.example.learnsphere.controller;

import com.example.learnsphere.dto.InstructorDTO;
import com.example.learnsphere.dto.InstructorProfileDTO;
import com.example.learnsphere.entity.Instructor;
import com.example.learnsphere.service.InstructorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/instructor")
@CrossOrigin(origins = "*")
public class InstructorController {

    @Autowired
    private InstructorService instructorService;

    @PostMapping("/update")
    public ResponseEntity<?> updateInstructor(@RequestBody InstructorDTO instructorDTO) {
        try {
            Instructor instructor = instructorService.updateInstructor(instructorDTO);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Instructor updated successfully",
                "instructor", instructor
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to update instructor: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getInstructorById(@PathVariable Long id) {
        try {
            Instructor instructor = instructorService.getById(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "instructor", instructor
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to get instructor: " + e.getMessage()
            ));
        }
    }

//    @GetMapping("/profile/{id}")
//    public ResponseEntity<?> getInstructorProfile(@PathVariable Long id) {
//        try {
//            InstructorProfileDTO profile = instructorService.getInstructorProfile(id);
//            if (profile != null) {
//                return ResponseEntity.ok(Map.of(
//                    "success", true,
//                    "profile", profile
//                ));
//            } else {
//                return ResponseEntity.ok(Map.of(
//                    "success", false,
//                    "message", "Instructor profile not found"
//                ));
//            }
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().body(Map.of(
//                "success", false,
//                "message", "Failed to get instructor profile: " + e.getMessage()
//            ));
//        }
//    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getInstructorByUserId(@PathVariable Long userId) {
        try {
            Instructor instructor = instructorService.getByUserId(userId);
            if (instructor != null) {
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "instructorId", instructor.getId(),
                    "instructor", instructor
                ));
            } else {
                return ResponseEntity.ok(Map.of(
                    "success", false,
                    "message", "Instructor not found for user ID: " + userId
                ));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to get instructor by user ID: " + e.getMessage()
            ));
        }
    }
}