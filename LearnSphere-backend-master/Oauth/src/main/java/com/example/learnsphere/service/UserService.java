package com.example.learnsphere.service;


import com.example.learnsphere.dto.StudentDTO;
import com.example.learnsphere.dto.UserDTO;
import com.example.learnsphere.entity.User;

import java.util.List;

public interface UserService {
    User registerUser(UserDTO userDTO);
    User registerInstructorUser(UserDTO userDTO);
    User authenticate(String email, String password);
    User getById(Long id);
    User getByEmail(String email);
    List<User> getAllUsers();
    
    // New methods
    void logout(String token);
    long getUsersCount();
    long getInstructorsCount();
    List<User> getUsersOnly();
    List<User> getInstructorsOnly();
    User updateStudent(StudentDTO studentDTO);
}

