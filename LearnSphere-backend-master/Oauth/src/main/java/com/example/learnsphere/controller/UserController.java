package com.example.learnsphere.controller;

import com.example.learnsphere.dto.StudentDTO;
import com.example.learnsphere.entity.User;
import com.example.learnsphere.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/learnsphere/users")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/logout")
    public ResponseEntity<String> logout(@RequestHeader("Authorization") String token) {
        try {
            userService.logout(token);
            return ResponseEntity.ok("Logged out successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Logout failed: " + e.getMessage());
        }
    }

    @GetMapping("/count")
    public ResponseEntity<Map<String, Long>> getUsersCount() {
        long usersCount = userService.getUsersCount();
        long instructorsCount = userService.getInstructorsCount();
        
        Map<String, Long> response = Map.of(
            "usersCount", usersCount,
            "instructorsCount", instructorsCount
        );
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/students")
    public ResponseEntity<?> getRegularUsers() {
        try {
            List<User> users = userService.getUsersOnly();
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to fetch regular users: " + e.getMessage());
        }
    }

    @GetMapping("/students/{id}")
    public ResponseEntity<?> getStudentById(@PathVariable Long id) {
        try {
            User user = userService.getById(id);
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            if (user.getIsInstructor()) {
                return ResponseEntity.badRequest().body("User is an instructor, not a student");
            }
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to fetch student: " + e.getMessage());
        }
    }

    @GetMapping("/instructors")
    public ResponseEntity<?> getInstructors() {
        try {
            List<User> instructors = userService.getInstructorsOnly();
            return ResponseEntity.ok(instructors);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to fetch instructors: " + e.getMessage());
        }
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> allUsers = userService.getAllUsers();
            return ResponseEntity.ok(allUsers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to fetch all users: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try {
            User user = userService.getById(id);
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to fetch user: " + e.getMessage());
        }
    }

    @PutMapping("/update-student")
    public ResponseEntity<?> updateStudent(@RequestBody StudentDTO studentDTO) {
        try {
            User updatedUser = userService.updateStudent(studentDTO);
            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to update student: " + e.getMessage());
        }
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<?> updateStudentById(@PathVariable Long id, @RequestBody StudentDTO studentDTO) {
        try {
        
            studentDTO.setUserId(id);
            User updatedUser = userService.updateStudent(studentDTO);
            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to update student: " + e.getMessage());
        }
    }
}

