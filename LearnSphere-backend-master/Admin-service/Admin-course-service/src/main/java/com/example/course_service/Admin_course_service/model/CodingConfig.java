package com.example.course_service.Admin_course_service.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class CodingConfig {
    private String title;
    private String instructions;
    
    @JsonProperty("starterCode")
    private String starterCode;
    
    @JsonProperty("expected_output")
    private String expectedOutput;
    
    private String hint;
    private String language;
    private String difficulty;
    
    @JsonProperty("time_limit")
    private Integer timeLimit;
    
    @JsonProperty("test_cases")
    private List<TestCase> testCases;
    
    @JsonProperty("total_test_cases")
    private int totalTestCases;

    // Default constructor
    public CodingConfig() {}

    // Parameterized constructor
    public CodingConfig(String title, String instructions, String starterCode, String expectedOutput,
                       String hint, String language, String difficulty, Integer timeLimit,
                       List<TestCase> testCases, int totalTestCases) {
        this.title = title;
        this.instructions = instructions;
        this.starterCode = starterCode;
        this.expectedOutput = expectedOutput;
        this.hint = hint;
        this.language = language;
        this.difficulty = difficulty;
        this.timeLimit = timeLimit;
        this.testCases = testCases;
        this.totalTestCases = totalTestCases;
    }

    // Getters and Setters
    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

    public String getStarterCode() {
        return starterCode;
    }

    public void setStarterCode(String starterCode) {
        this.starterCode = starterCode;
    }

    public String getExpectedOutput() {
        return expectedOutput;
    }

    public void setExpectedOutput(String expectedOutput) {
        this.expectedOutput = expectedOutput;
    }

    public String getHint() {
        return hint;
    }

    public void setHint(String hint) {
        this.hint = hint;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public Integer getTimeLimit() {
        return timeLimit;
    }

    public void setTimeLimit(Integer timeLimit) {
        this.timeLimit = timeLimit;
    }

    public List<TestCase> getTestCases() {
        return testCases;
    }

    public void setTestCases(List<TestCase> testCases) {
        this.testCases = testCases;
    }

    public int getTotalTestCases() {
        return totalTestCases;
    }

    public void setTotalTestCases(int totalTestCases) {
        this.totalTestCases = totalTestCases;
    }

    @Override
    public String toString() {
        return "CodingConfig{" +
                "title='" + title + '\'' +
                ", instructions='" + instructions + '\'' +
                ", starterCode='" + starterCode + '\'' +
                ", expectedOutput='" + expectedOutput + '\'' +
                ", hint='" + hint + '\'' +
                ", language='" + language + '\'' +
                ", difficulty='" + difficulty + '\'' +
                ", timeLimit=" + timeLimit +
                ", testCases=" + testCases +
                ", totalTestCases=" + totalTestCases +
                '}';
    }
}