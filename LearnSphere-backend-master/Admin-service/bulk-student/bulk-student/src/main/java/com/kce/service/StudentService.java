package com.kce.service;

import com.kce.model.Student;
import com.kce.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    public Student saveSingleStudent(Student student) {
        if (studentRepository.findAllEmails().contains(student.getEmail())) {
            throw new IllegalArgumentException("Student with this email already exists: " + student.getEmail());
        }
        return studentRepository.save(student);
    }

    public void saveBulkStudents(List<Student> students) {
        // Step 1: Fetch all existing emails from DB
        Set<String> existingEmails = studentRepository.findAllEmails()
                .stream()
                .collect(Collectors.toSet());

        // Step 2: Filter out students whose email already exists
        List<Student> newStudents = students.stream()
                .filter(s -> !existingEmails.contains(s.getEmail()))
                .collect(Collectors.toList());

        // Step 3: Save only non-duplicate students
        studentRepository.saveAll(newStudents);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }
}
