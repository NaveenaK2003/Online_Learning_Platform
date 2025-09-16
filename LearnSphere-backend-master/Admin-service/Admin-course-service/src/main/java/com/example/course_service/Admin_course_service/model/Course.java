package com.example.course_service.Admin_course_service.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.Date;
import java.util.List;

public class Course {

    @JsonProperty("course_id")
    private String courseId;

    @JsonProperty("course_name")
    private String courseName;

    private String level;
    private String language;

    @JsonProperty("instructor_name")
    private String instructorName;

    private String price;
    private boolean certification;
    private List<String> outcome;
    private String status;
    private float rating;
    private long students;

    @JsonProperty("created_at")
    private Date createdAt;

    @JsonProperty("updated_at")
    private Date updatedAt;

    @JsonProperty("instructor_id")
    private Long instructorId;

    @JsonProperty("total_no_hours")
    private String totalNoHours;

    @JsonProperty("pdf_available")
    private boolean pdfAvailable;

    @JsonProperty("video_file")
    private String videoFile;

    @JsonProperty("image_file")
    private String imageFile;

    @JsonProperty("about_course")
    private AboutCourse aboutCourse;
    
    @JsonProperty("course_session")
    private List<CourseSession> courseSession;

    @JsonProperty("no_of_sessions")
    private int noOfSessions;

    // Default constructor
    public Course() {}

    // Parameterized constructor
    public Course(String courseId, String courseName, String level, String language,
                  String instructorName, String price, boolean certification, List<String> outcome,
                  String status, float rating, long students, Date createdAt,
                  Date updatedAt, Long instructorId, String totalNoHours,
                  boolean pdfAvailable, String videoFile, String imageFile, AboutCourse aboutCourse,
                  List<CourseSession> courseSession, int noOfSessions) {
        this.courseId = courseId;
        this.courseName = courseName;
        this.level = level;
        this.language = language;
        this.instructorName = instructorName;
        this.price = price;
        this.certification = certification;
        this.outcome = outcome;
        this.status = status;
        this.rating = rating;
        this.students = students;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.instructorId = instructorId;
        this.totalNoHours = totalNoHours;
        this.pdfAvailable = pdfAvailable;
        this.videoFile = videoFile;
        this.imageFile = imageFile;
        this.aboutCourse = aboutCourse;
        this.courseSession = courseSession;
        this.noOfSessions = noOfSessions;
    }

    // Getters and Setters
    public String getCourseId() { return courseId; }
    public void setCourseId(String courseId) { this.courseId = courseId; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }

    public String getLevel() { return level; }
    public void setLevel(String level) { this.level = level; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getInstructorName() { return instructorName; }
    public void setInstructorName(String instructorName) { this.instructorName = instructorName; }

    public String getPrice() { return price; }
    public void setPrice(String price) { this.price = price; }

    public boolean isCertification() { return certification; }
    public void setCertification(boolean certification) { this.certification = certification; }

    public List<String> getOutcome() { return outcome; }
    public void setOutcome(List<String> outcome) { this.outcome = outcome; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public float getRating() { return rating; }
    public void setRating(float rating) { this.rating = rating; }

    public long getStudents() { return students; }
    public void setStudents(long students) { this.students = students; }

    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }

    public Date getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Date updatedAt) { this.updatedAt = updatedAt; }

    public Long getInstructorId() { return instructorId; }
    public void setInstructorId(Long instructorId) { this.instructorId = instructorId; }

    public String getTotalNoHours() { return totalNoHours; }
    public void setTotalNoHours(String totalNoHours) { this.totalNoHours = totalNoHours; }

    public boolean isPdfAvailable() { return pdfAvailable; }
    public void setPdfAvailable(boolean pdfAvailable) { this.pdfAvailable = pdfAvailable; }

    public String getVideoFile() { return videoFile; }
    public void setVideoFile(String videoFile) { this.videoFile = videoFile; }

    public String getImageFile() { return imageFile; }
    public void setImageFile(String imageFile) { this.imageFile = imageFile; }

    public AboutCourse getAboutCourse() { return aboutCourse; }
    public void setAboutCourse(AboutCourse aboutCourse) { this.aboutCourse = aboutCourse; }
    
    public List<CourseSession> getCourseSession() { return courseSession; }
    public void setCourseSession(List<CourseSession> courseSession) { this.courseSession = courseSession; }
    
    public int getNoOfSessions() { return noOfSessions; }
    public void setNoOfSessions(int noOfSessions) { this.noOfSessions = noOfSessions; }

    @Override
    public String toString() {
        return "Course{" +
                "courseId='" + courseId + '\'' +
                ", courseName='" + courseName + '\'' +
                ", level='" + level + '\'' +
                ", language='" + language + '\'' +
                ", instructorName='" + instructorName + '\'' +
                ", price='" + price + '\'' +
                ", certification=" + certification +
                ", outcome=" + outcome +
                ", status='" + status + '\'' +
                ", rating=" + rating +
                ", students=" + students +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                ", instructorId=" + instructorId +
                ", totalNoHours='" + totalNoHours + '\'' +
                ", pdfAvailable=" + pdfAvailable +
                ", videoFile='" + videoFile + '\'' +
                ", imageFile='" + imageFile + '\'' +
                ", aboutCourse=" + aboutCourse +
                ", courseSession=" + courseSession +
                ", noOfSessions=" + noOfSessions +
                '}';
    }
}
