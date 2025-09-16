package com.learnsphere.course.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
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
    private  int totalTestCases;
}