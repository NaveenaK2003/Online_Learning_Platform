package com.example.course_service.Admin_course_service.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class CourseSession {
    private String id;
    private String session;
    
    @JsonProperty("module_description")
    private String moduleDescription;
    
    private List<Content> content;

    // Default constructor
    public CourseSession() {}

    // Parameterized constructor
    public CourseSession(String id, String session, String moduleDescription, List<Content> content) {
        this.id = id;
        this.session = session;
        this.moduleDescription = moduleDescription;
        this.content = content;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getSession() {
        return session;
    }

    public void setSession(String session) {
        this.session = session;
    }

    public String getModuleDescription() {
        return moduleDescription;
    }

    public void setModuleDescription(String moduleDescription) {
        this.moduleDescription = moduleDescription;
    }

    public List<Content> getContent() {
        return content;
    }

    public void setContent(List<Content> content) {
        this.content = content;
    }

    @Override
    public String toString() {
        return "CourseSession{" +
                "id='" + id + '\'' +
                ", session='" + session + '\'' +
                ", moduleDescription='" + moduleDescription + '\'' +
                ", content=" + content +
                '}';
    }
}