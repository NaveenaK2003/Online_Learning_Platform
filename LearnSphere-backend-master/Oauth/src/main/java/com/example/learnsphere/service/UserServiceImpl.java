package com.example.learnsphere.service;

import com.example.learnsphere.dto.StudentDTO;
import com.example.learnsphere.dto.UserDTO;
import com.example.learnsphere.entity.User;
import com.example.learnsphere.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserServiceImpl implements UserService{

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public User registerUser(UserDTO userDTO) {
        if(userRepository.existsByEmail(userDTO.getEmail())){
            throw new RuntimeException("Email already exists");
        }
        User user = new User();
        user.setFullName(userDTO.getFullName());
        user.setEmail(userDTO.getEmail());
        user.setPassword(passwordEncoder.encode(userDTO.getPassword()));
        user.setIsInstructor(userDTO.isInstructor());
        return userRepository.save(user);
    }

    @Override
    public User registerInstructorUser(UserDTO userDTO) {
        if(userRepository.existsByEmail(userDTO.getEmail())){
            throw new RuntimeException("Email already exists");
        }
        User user = new User();
        user.setFullName(userDTO.getFullName());
        user.setEmail(userDTO.getEmail());
        user.setPassword(passwordEncoder.encode(userDTO.getPassword()));
        user.setIsInstructor(userDTO.isInstructor());
        return userRepository.save(user);
    }

    @Override
    public User authenticate(String email, String password) {
        User user = userRepository.findByEmail(email);
        if(user != null && passwordEncoder.matches(password, user.getPassword())){
            return user;
        }
        return null;
    }

    @Override
    public User getById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    @Override
    public User getByEmail(String email) {
        System.out.println("Looking up user by email: " + email);
        User user = userRepository.findByEmail(email);
        if (user != null) {
            System.out.println("User found: " + user.getEmail() + ", ID: " + user.getId());
        } else {
            System.out.println("User not found for email: " + email);
        }
        return user;
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public void logout(String token) {
        // In a real application, you would add the token to a blacklist
        // For now, we'll just log the logout action
        System.out.println("User logged out with token: " + token);
    }

    @Override
    public long getUsersCount() {
        return userRepository.countByIsInstructorFalse();
    }

    @Override
    public long getInstructorsCount() {
        return userRepository.countByIsInstructorTrue();
    }

    @Override
    public List<User> getUsersOnly() {
        return userRepository.findByIsInstructorFalse();
    }

    @Override
    public List<User> getInstructorsOnly() {
        return userRepository.findByIsInstructorTrue();
    }

    @Override
    public User updateStudent(StudentDTO studentDTO) {
        User user = userRepository.findById(studentDTO.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + studentDTO.getUserId()));
        
        // Check if user is not an instructor
        if (user.getIsInstructor()) {
            throw new RuntimeException("Cannot update instructor details using student update endpoint");
        }
        
        // Update user fields
        user.setFullName(studentDTO.getFullName());
        user.setEmail(studentDTO.getEmail());
        user.setPhoneNumber(studentDTO.getPhoneNumber());
        user.setAddress(studentDTO.getAddress());
        user.setAbout(studentDTO.getAbout());
        user.setPortfolioWebsiteUrl(studentDTO.getPortfolioWebsiteUrl());
        
        return userRepository.save(user);
    }
}

