package com.example.learnsphere.service;

import com.example.learnsphere.dto.InstructorDTO;
import com.example.learnsphere.dto.InstructorProfileDTO;
import com.example.learnsphere.entity.Instructor;

public interface InstructorService {
    Instructor updateInstructor(InstructorDTO instructorDTO);
    Instructor getById(Long id);
//    InstructorProfileDTO getInstructorProfile(Long id);
    Instructor getByUserId(Long userId);
}