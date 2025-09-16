package com.kce.repository;

import com.kce.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {

    // Custom method to get all emails
    @Query("SELECT s.email FROM Student s")
    List<String> findAllEmails();
}
