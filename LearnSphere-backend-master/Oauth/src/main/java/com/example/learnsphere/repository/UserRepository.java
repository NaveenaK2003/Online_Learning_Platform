package com.example.learnsphere.repository;

import com.example.learnsphere.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);
    boolean existsByEmail(String email);
    
    // New methods for counting and filtering users
    long countByIsInstructorFalse();
    long countByIsInstructorTrue();
    List<User> findByIsInstructorFalse();
    List<User> findByIsInstructorTrue();
}

