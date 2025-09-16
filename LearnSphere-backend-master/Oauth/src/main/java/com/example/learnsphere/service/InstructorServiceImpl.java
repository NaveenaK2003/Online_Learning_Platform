 package com.example.learnsphere.service;


import com.example.learnsphere.dto.InstructorDTO;
import com.example.learnsphere.dto.InstructorProfileDTO;
import com.example.learnsphere.entity.Instructor;
import com.example.learnsphere.entity.User;
import com.example.learnsphere.repository.InstructorRepository;
import com.example.learnsphere.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.stream.Collectors;

@Service
public class InstructorServiceImpl implements InstructorService {

    @Autowired
    private InstructorRepository instructorRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Override
    public Instructor updateInstructor(InstructorDTO dto) {
        if(dto.getUserId() == null)
            throw new RuntimeException("UserId is required");

        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Instructor instructor = instructorRepository.findByUserId(user.getId());
        if(instructor == null) {
            instructor = new Instructor();
            instructor.setUser(user);
            instructor.setId(user.getId());
        }

        instructor.setDob(dto.getDob());
        instructor.setContactNumber(dto.getContactNumber());
        instructor.setHighestQualification(dto.getHighestQualification());
        instructor.setAreaOfInterest(dto.getAreaOfInterest());
        instructor.setYearsOfExperience(dto.getYearsOfExperience());
        instructor.setLinkedin(dto.getLinkedin());
        instructor.setGithub(dto.getGithub());
        instructor.setPortfolio(dto.getPortfolio());
        instructor.setTwitter(dto.getTwitter());
        instructor.setAddress(dto.getAddress());
        instructor.setBankHolderName(dto.getBankHolderName());
        instructor.setAccountNumber(dto.getAccountNumber());
        instructor.setIfscCode(dto.getIfscCode());
        instructor.setPanNumber(dto.getPanNumber());
        instructor.setAadharNumber(dto.getAadharNumber());
        instructor.setAbout(dto.getAbout());
        instructor.setDescription(dto.getDescription());
//        instructor.setRating(dto.getRating());

        try {
            if(dto.getSkills() != null) {
                instructor.setSkills(objectMapper.writeValueAsString(dto.getSkills()));
            }
            if(dto.getCertificates() != null) {
                var certs = dto.getCertificates().stream()
                        .map(c -> {
                            try { return objectMapper.writeValueAsString(c); }
                            catch (JsonProcessingException e){ return "{}"; }
                        }).collect(Collectors.toList());
                instructor.setCertificates(objectMapper.writeValueAsString(certs));
            }
        } catch (JsonProcessingException e){
            throw new RuntimeException("Error processing JSON", e);
        }

        return instructorRepository.save(instructor);
    }

    @Override
    public Instructor getById(Long id) {
        return instructorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Instructor not found"));
    }

    @Override
    public Instructor getByUserId(Long userId) {
        return instructorRepository.findByUserId(userId);
    }

//    @Override
//    public InstructorProfileDTO getInstructorProfile(Long id, String name) {
//        Instructor instructor = null;
//
//        if (id != null) {
//            instructor = instructorRepository.findById(id).orElse(null);
//        } else if (name != null) {
//            instructor = instructorRepository.findByUserFullName(name);
//        }
//
//        if (instructor == null) {
//            return null;
//        }
//
//        InstructorProfileDTO dtoOut = new InstructorProfileDTO();
//        dtoOut.setId(instructor.getId());
//        dtoOut.setName(instructor.getUser().getFullName());
//        dtoOut.setSummary(instructor.getDescription());
//        dtoOut.setAvatar("https://i.pravatar.cc/300"); // Default avatar
//        dtoOut.setAbout(instructor.getAbout());
//        dtoOut.setHighlights(instructor.getHighestQualification() + " • " + instructor.getYearsOfExperience() + " years experience");
//        dtoOut.setRating(instructor.getRating());
//        dtoOut.setNumberOfCourses(0); // TODO: Implement course counting when Course entity is available
//
//        return dtoOut;
//    }
}