package com.example.learnsphere.controller;

import com.example.learnsphere.config.JwtTokenProvider;
import com.example.learnsphere.dto.ForgotPasswordRequest;
import com.example.learnsphere.dto.InstructorDTO;
import com.example.learnsphere.dto.LoginRequest;
import com.example.learnsphere.dto.LoginResponse;
import com.example.learnsphere.dto.UserDTO;
import com.example.learnsphere.entity.Instructor;
import com.example.learnsphere.entity.User;
import com.example.learnsphere.service.ForgotPasswordService;
import com.example.learnsphere.service.InstructorService;
import com.example.learnsphere.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/learnsphere/auth")
@Validated
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private InstructorService instructorService;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private ForgotPasswordService forgotPasswordService;

    @PostMapping("/create-user")
    public ResponseEntity<?> createUser( @RequestBody UserDTO userDTO){
        if(userDTO.isInstructor()) {
            return ResponseEntity.badRequest().body("Use /create-instructor endpoint for instructors");
        }
        User user;
        try {
            user = userService.registerUser(userDTO);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
        return ResponseEntity.ok(user);
    }

    @PostMapping("/create-instructor")
    public ResponseEntity<?> createInstructorUser(@Valid @RequestBody UserDTO userDTO){
        if(!userDTO.isInstructor()) {
            return ResponseEntity.badRequest().body("User must be instructor for this endpoint");
        }
        User user;
        try {
            user = userService.registerInstructorUser(userDTO);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
        return ResponseEntity.ok(user);
    }

    @PutMapping("/update-instructor")
    public ResponseEntity<?> updateInstructor(@RequestBody InstructorDTO instructorDTO){

        try {
            Instructor instructor = instructorService.updateInstructor(instructorDTO);
            return ResponseEntity.ok(instructor);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
        }
    }

    @GetMapping("/user/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id){
        User user = userService.getById(id);
        if(user == null)
            return ResponseEntity.notFound().build();
        return ResponseEntity.ok(user);
    }

    @GetMapping("/user/email/{email}")
    public ResponseEntity<?> getUserByEmail(@PathVariable String email){
        System.out.println("AuthController: Getting user by email: " + email);
        User user = userService.getByEmail(email);
        if(user == null) {
            System.out.println("AuthController: User not found for email: " + email);
            return ResponseEntity.notFound().build();
        }
        System.out.println("AuthController: User found, returning user data");
        return ResponseEntity.ok(user);
    }

    @GetMapping("/instructor/{id}")
    public ResponseEntity<?> getInstructorById(@PathVariable Long id){
        try {
            Instructor instructor = instructorService.getById(id);
            return ResponseEntity.ok(instructor);
        } catch (RuntimeException ex) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest loginRequest){
        User user = userService.authenticate(loginRequest.getEmail(), loginRequest.getPassword());
        if(user == null){
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
        }
        String token = jwtTokenProvider.generateToken(user);
        return ResponseEntity.ok(new LoginResponse(token, user.getIsInstructor()));
    }





    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return forgotPasswordService.sendResetLink(request.getEmail());
    }

    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(
            @RequestParam String token,
            @RequestParam String newPassword,
            @RequestParam String confirmPassword
    ) {
        return forgotPasswordService.resetPassword(token, newPassword, confirmPassword);
    }

    @GetMapping("/debug/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }


}

