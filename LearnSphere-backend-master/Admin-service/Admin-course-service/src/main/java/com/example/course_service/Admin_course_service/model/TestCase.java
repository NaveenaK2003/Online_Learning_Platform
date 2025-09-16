package com.example.course_service.Admin_course_service.model;

import com.fasterxml.jackson.annotation.JsonProperty;

public class TestCase {
    private String input;
    
    @JsonProperty("expected")
    private String expectedOutput;
    
    private String description;

    // Default constructor
    public TestCase() {}

    // Parameterized constructor
    public TestCase(String input, String expectedOutput, String description) {
        this.input = input;
        this.expectedOutput = expectedOutput;
        this.description = description;
    }

    // Getters and Setters
    public String getInput() {
        return input;
    }

    public void setInput(String input) {
        this.input = input;
    }

    public String getExpectedOutput() {
        return expectedOutput;
    }

    public void setExpectedOutput(String expectedOutput) {
        this.expectedOutput = expectedOutput;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    @Override
    public String toString() {
        return "TestCase{" +
                "input='" + input + '\'' +
                ", expectedOutput='" + expectedOutput + '\'' +
                ", description='" + description + '\'' +
                '}';
    }
}