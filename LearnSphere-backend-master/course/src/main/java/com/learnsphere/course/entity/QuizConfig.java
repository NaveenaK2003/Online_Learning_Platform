package com.learnsphere.course.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuizConfig {
    private String id;
    private String topic;
    private String courseId;
    private List<QuizQuestion> questions;
}