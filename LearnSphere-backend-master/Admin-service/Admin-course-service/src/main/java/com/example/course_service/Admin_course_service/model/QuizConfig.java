package com.example.course_service.Admin_course_service.model;

import java.util.List;

public class QuizConfig {
    private String id;
    private String topic;
    private String courseId;
    private List<QuizQuestion> questions;

    // Default constructor
    public QuizConfig() {}

    // Parameterized constructor
    public QuizConfig(String id, String topic, String courseId, List<QuizQuestion> questions) {
        this.id = id;
        this.topic = topic;
        this.courseId = courseId;
        this.questions = questions;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getCourseId() {
        return courseId;
    }

    public void setCourseId(String courseId) {
        this.courseId = courseId;
    }

    public List<QuizQuestion> getQuestions() {
        return questions;
    }

    public void setQuestions(List<QuizQuestion> questions) {
        this.questions = questions;
    }

    @Override
    public String toString() {
        return "QuizConfig{" +
                "id='" + id + '\'' +
                ", topic='" + topic + '\'' +
                ", courseId='" + courseId + '\'' +
                ", questions=" + questions +
                '}';
    }
}