package com.example.course_service.Admin_course_service.model;

import com.fasterxml.jackson.annotation.JsonProperty;

public class Content {
    private String id;
    private String title;
    private String type;
    private String url;
    private String description;
    private Integer duration;
    private QuizConfig quizConfig;
    private CodingConfig codingConfig;

    // Default constructor
    public Content() {}

    // Parameterized constructor
    public Content(String id, String title, String type, String url, String description, 
                  Integer duration, QuizConfig quizConfig, CodingConfig codingConfig) {
        this.id = id;
        this.title = title;
        this.type = type;
        this.url = url;
        this.description = description;
        this.duration = duration;
        this.quizConfig = quizConfig;
        this.codingConfig = codingConfig;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getDuration() {
        return duration;
    }

    public void setDuration(Integer duration) {
        this.duration = duration;
    }

    public QuizConfig getQuizConfig() {
        return quizConfig;
    }

    public void setQuizConfig(QuizConfig quizConfig) {
        this.quizConfig = quizConfig;
    }

    public CodingConfig getCodingConfig() {
        return codingConfig;
    }

    public void setCodingConfig(CodingConfig codingConfig) {
        this.codingConfig = codingConfig;
    }

    @Override
    public String toString() {
        return "Content{" +
                "id='" + id + '\'' +
                ", title='" + title + '\'' +
                ", type='" + type + '\'' +
                ", url='" + url + '\'' +
                ", description='" + description + '\'' +
                ", duration=" + duration +
                ", quizConfig=" + quizConfig +
                ", codingConfig=" + codingConfig +
                '}';
    }
}