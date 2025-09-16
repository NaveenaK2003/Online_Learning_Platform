package com.example.course_service.Admin_course_service.model;

import java.util.List;

public class QuizQuestion {
    private String question;
    private String type;
    private List<String> options;
    private Integer correct;

    // Default constructor
    public QuizQuestion() {}

    // Parameterized constructor
    public QuizQuestion(String question, String type, List<String> options, Integer correct) {
        this.question = question;
        this.type = type;
        this.options = options;
        this.correct = correct;
    }

    // Getters and Setters
    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public List<String> getOptions() {
        return options;
    }

    public void setOptions(List<String> options) {
        this.options = options;
    }

    public Integer getCorrect() {
        return correct;
    }

    public void setCorrect(Integer correct) {
        this.correct = correct;
    }

    @Override
    public String toString() {
        return "QuizQuestion{" +
                "question='" + question + '\'' +
                ", type='" + type + '\'' +
                ", options=" + options +
                ", correct=" + correct +
                '}';
    }
}