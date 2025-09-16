package com.learnsphere.enrollment.controller;


import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "*")
public class TestController {

    @GetMapping("/test")
    public String test() {
        return "Learnsphere Backend is running! Enrollment system is ready.";
    }

    @GetMapping("/")
    public String home() {
        return "Welcome to Learnsphere Backend - Course Enrollment System";
    }
}