package com.learnsphere.course.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;
import java.util.List;

@Document(collection = "courses")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Course {

    @Id
    private String courseId;

    @JsonProperty("course_name")
    private String courseName;

    private String level;
    private String language;

    @JsonProperty("instructor_id")
    private Long instructorId;

    private  String instructorName;

    @JsonProperty("total_no_hours")
    private String totalNoHours;

    private String price;
    private boolean certification;

    @JsonProperty("pdf_available")
    private boolean pdfAvailable;

    @JsonProperty("video_file")
    private String videoFile;

    @JsonProperty("image_file")
    private String imageFile;

    @JsonProperty("about_course")
    private AboutCourse aboutCourse;

    private List<String> outcome;

    @JsonProperty("course_content")
    private List<CourseSession> courseSession;

    @JsonProperty("no_of_sessions")
    private int noOfSessions;

    private String status;

    private float rating = 0;
    private long students = 0;
    private Date createdAt;
    private Date updatedAt;
}
