package com.example.course_service.Admin_course_service.model;

import java.util.List;

/**
 * Represents additional information about a course
 */
public class AboutCourse {
    private List<String> skills;
    private String completeDescription;

    // Default constructor
    public AboutCourse() {
    }

    // Parameterized constructor
    public AboutCourse(List<String> skills, String completeDescription) {
        this.skills = skills;
        this.completeDescription = completeDescription;
    }

    // Getters and Setters
    public List<String> getSkills() {
        return skills;
    }

    public void setSkills(List<String> skills) {
        this.skills = skills;
    }

    public String getCompleteDescription() {
        return completeDescription;
    }

    public void setCompleteDescription(String completeDescription) {
        this.completeDescription = completeDescription;
    }

    @Override
    public String toString() {
        return "AboutCourse{" +
                "skills=" + skills +
                ", completeDescription='" + completeDescription + '\'' +
                '}';
    }
}