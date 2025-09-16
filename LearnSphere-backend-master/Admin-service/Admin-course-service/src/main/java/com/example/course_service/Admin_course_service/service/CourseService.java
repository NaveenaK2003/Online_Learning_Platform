package com.example.course_service.Admin_course_service.service;

import com.example.course_service.Admin_course_service.client.CourseServiceClient;
import com.example.course_service.Admin_course_service.model.Course;
import com.example.course_service.Admin_course_service.model.PageResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class CourseService {

    private final CourseServiceClient courseServiceClient;

    @Autowired
    public CourseService(CourseServiceClient courseServiceClient) {
        this.courseServiceClient = courseServiceClient;
    }

    public List<Course> getAllCourses() {
        try {
            // Get the paginated response and extract the content (list of courses)
            PageResponse<Course> pageResponse = courseServiceClient.getAllCourses(0, 100);
            
            // Check if the response or content is null
            if (pageResponse == null || pageResponse.getContent() == null) {
                // Return empty course templates instead of null
                return getEmptyCourseTemplates();
            }
            
            List<Course> courses = pageResponse.getContent();
            // Process each course to ensure no null fields
            for (Course course : courses) {
                ensureNonNullFields(course);
            }
            
            return courses;
        } catch (Exception e) {
            // Log the error
            System.err.println("Error fetching courses: " + e.getMessage());
            // Return empty course templates in case of error
            return getEmptyCourseTemplates();
        }
    }

    public Course getCourseById(String courseId) {
        try {
            // Convert String courseId to Long id if needed by the client
            Long id = null;
            try {
                // Try to parse the courseId as a Long if it's numeric
                if (courseId != null && courseId.matches("\\d+")) {
                    id = Long.parseLong(courseId);
                }
            } catch (NumberFormatException e) {
                // If parsing fails, we'll pass null to the client
                System.err.println("Invalid courseId format: " + e.getMessage());
            }
            
            Course course = (id != null) ? courseServiceClient.getCourseById(id) : null;
            if (course == null) {
                // Return a default course template if the API returns null
                return getEmptyCourseTemplates().get(0);
            }
            // Ensure no null fields in the course
            ensureNonNullFields(course);
            return course;
        } catch (Exception e) {
            System.err.println("Error fetching course by ID: " + e.getMessage());
            // Return a default course template in case of error
            return getEmptyCourseTemplates().get(0);
        }
    }

    public List<Course> getCoursesByCategory(String category) {
        try {
            // Since there's no dedicated endpoint for category filtering, we'll get all courses and filter them
            PageResponse<Course> pageResponse = courseServiceClient.getAllCoursesForCategoryFiltering(0, 100);
            
            // Check if the response or content is null
            if (pageResponse == null || pageResponse.getContent() == null) {
                // Return empty course templates instead of null
                return getEmptyCourseTemplates();
            }
            
            List<Course> allCourses = pageResponse.getContent();
            // Process each course to ensure no null fields
            for (Course course : allCourses) {
                ensureNonNullFields(course);
            }
            
            // Since the Course model has changed, we need to adapt our filtering logic
            // We'll check if the level field matches the category as a fallback
            List<Course> filteredCourses = allCourses.stream()
                    .filter(course -> category.equalsIgnoreCase(course.getLevel()))
                    .collect(java.util.stream.Collectors.toList());
            
            // If no courses match the category, return templates
            if (filteredCourses.isEmpty()) {
                return getEmptyCourseTemplates();
            }
            
            return filteredCourses;
        } catch (Exception e) {
            System.err.println("Error fetching courses by category: " + e.getMessage());
            // Return empty course templates in case of error
            return getEmptyCourseTemplates();
        }
    }

    public List<Course> getCoursesByInstructorId(int instructorId) {
        try {
            // Convert int to Long if needed by the client
            Long longInstructorId = Long.valueOf(instructorId);
            List<Course> courses = courseServiceClient.getCoursesByInstructorId(longInstructorId);
            
            // Check if the response is null or empty
            if (courses == null || courses.isEmpty()) {
                // Return empty course templates instead of null
                return getEmptyCourseTemplates();
            }
            
            // Process each course to ensure no null fields
            for (Course course : courses) {
                ensureNonNullFields(course);
            }
            
            return courses;
        } catch (Exception e) {
            System.err.println("Error fetching courses by instructor ID: " + e.getMessage());
            // Return empty course templates in case of error
            return getEmptyCourseTemplates();
        }
    }
    
    /**
     * Creates a list of course templates for the admin to use as a starting point
     * @return List of Course objects with default values for all fields
     */
    public List<Course> getEmptyCourseTemplates() {
        List<Course> templates = new ArrayList<>();
        // Create a few course templates with default values
        for (int i = 0; i < 3; i++) {
            Course template = new Course();
            template.setCourseId("TEMPLATE-" + i);  // Using a template ID
            template.setCourseName("Course Name");
            template.setLevel("Beginner");
            template.setLanguage("English");
            template.setInstructorName("Instructor Name");
            template.setPrice("99.99");
            template.setCertification(true);
            template.setOutcome(new ArrayList<>(List.of("Outcome 1", "Outcome 2", "Outcome 3")));
            template.setStatus("Draft");
            template.setRating(0.0f);
            template.setStudents(0L);
            template.setCreatedAt(new java.util.Date());
            template.setUpdatedAt(new java.util.Date());
            template.setInstructorId(0L);  // Using 0 as a placeholder ID
            template.setTotalNoHours("8 hours");
            template.setPdfAvailable(false);
            template.setVideoFile("");
            template.setImageFile("https://example.com/placeholder.jpg");
            
            // Create and set AboutCourse
            com.example.course_service.Admin_course_service.model.AboutCourse aboutCourse = 
                new com.example.course_service.Admin_course_service.model.AboutCourse();
            aboutCourse.setSkills(new ArrayList<>(List.of("Skill 1", "Skill 2", "Skill 3")));
            aboutCourse.setCompleteDescription("Complete course description goes here.");
            template.setAboutCourse(aboutCourse);
            
            // Create empty course session list
            template.setCourseSession(new ArrayList<>());
            template.setNoOfSessions(0);
            
            templates.add(template);
        }
        return templates;
    }
    
    /**
     * Ensures that all fields in a Course object have non-null values
     * @param course The Course object to check and update
     */
    private void ensureNonNullFields(Course course) {
        if (course == null) return;
        
        // Set default values for null fields
        if (course.getCourseId() == null) course.setCourseId("COURSE-" + System.currentTimeMillis());
        if (course.getCourseName() == null) course.setCourseName("Untitled Course");
        if (course.getLevel() == null) course.setLevel("Beginner");
        if (course.getLanguage() == null) course.setLanguage("English");
        if (course.getInstructorName() == null) course.setInstructorName("Unknown Instructor");
        if (course.getPrice() == null) course.setPrice("0");
        if (course.getOutcome() == null) course.setOutcome(new ArrayList<>());
        if (course.getStatus() == null) course.setStatus("Draft");
        if (course.getCreatedAt() == null) course.setCreatedAt(new java.util.Date());
        if (course.getUpdatedAt() == null) course.setUpdatedAt(new java.util.Date());
        if (course.getInstructorId() == null) course.setInstructorId(0L);
        if (course.getTotalNoHours() == null) course.setTotalNoHours("0 hours");
        if (course.getVideoFile() == null) course.setVideoFile("");
        if (course.getImageFile() == null) course.setImageFile("https://example.com/placeholder.jpg");
        if (course.getCourseSession() == null) course.setCourseSession(new ArrayList<>());
        
        // Create AboutCourse if null
        if (course.getAboutCourse() == null) {
            com.example.course_service.Admin_course_service.model.AboutCourse aboutCourse = 
                new com.example.course_service.Admin_course_service.model.AboutCourse();
            aboutCourse.setSkills(new ArrayList<>(List.of("No skills specified")));
            aboutCourse.setCompleteDescription("No description available.");
            course.setAboutCourse(aboutCourse);
        } else {
            // Ensure AboutCourse fields are not null
            if (course.getAboutCourse().getSkills() == null) {
                course.getAboutCourse().setSkills(new ArrayList<>(List.of("No skills specified")));
            }
            if (course.getAboutCourse().getCompleteDescription() == null) {
                course.getAboutCourse().setCompleteDescription("No description available.");
            }
        }
    }
}