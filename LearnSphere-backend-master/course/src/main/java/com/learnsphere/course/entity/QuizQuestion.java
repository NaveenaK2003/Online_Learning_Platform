package com.learnsphere.course.entity;

import com.fasterxml.jackson.annotation.JsonProperty; // Added import
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuizQuestion {
    private String question;
    private String type;
    private List<String> options;
    private Integer correct;
}