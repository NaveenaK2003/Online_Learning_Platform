package com.learnsphere.course.service.impl;

import com.learnsphere.course.dto.Enrollment;
import com.learnsphere.course.dto.Instructor;
import com.learnsphere.course.entity.Content;
import com.learnsphere.course.entity.Course;
import com.learnsphere.course.entity.CourseSession;
import com.learnsphere.course.feign.EnrollmentFeign;
import com.learnsphere.course.feign.InstructorFeign;
import com.learnsphere.course.repository.CourseRepository;
import com.learnsphere.course.service.CourseService;
import com.learnsphere.course.util.CourseNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

import java.util.*;

@Service
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final EnrollmentFeign enrollmentFeign;
    private  final InstructorFeign instructorFeign;

    @Autowired
    public CourseServiceImpl(CourseRepository courseRepository, EnrollmentFeign enrollmentFeign ,InstructorFeign instructorFeign) {
        this.courseRepository = courseRepository;
        this.enrollmentFeign = enrollmentFeign;
        this.instructorFeign = instructorFeign;
    }

    //                                   GET METHODS
    // Get all courses (with pagination)
    @Override
    public Page<Course> getCourses(int page, int size, String status) {
        Page<Course> coursesPage = courseRepository.findByStatus(status, PageRequest.of(page, size));

        // Iterate through courses and set students count
        for (Course course : coursesPage.getContent()) {
            Long count = enrollmentFeign.getEnrollmentCount(course.getCourseId()).getBody();

            course.setStudents(count);

        }

        return coursesPage;
    }

    @Override
    public Page<Course> getCoursesWithoutStatus(int page, int size) {
        Page<Course> coursesPage = courseRepository.findByWithoutStatus(PageRequest.of(page, size));

        // Iterate through courses and set students count
        for (Course course : coursesPage.getContent()) {
            Long count = enrollmentFeign.getEnrollmentCount(course.getCourseId()).getBody();

            course.setStudents(count);

        }



        return coursesPage;
    }

    // Get total number of courses by status
    @Override
    public Long getCourseCount(String status) {
        return courseRepository.countByStatus(status);
    }

    // Get course by ID
    @Override
    public Course getCourseById(String courseId) {
        Optional<Course> courseOpt = courseRepository.findById(courseId);
        if (courseOpt.isPresent()) {
            Course course = courseOpt.get();
            Long count = enrollmentFeign.getEnrollmentCount(courseId).getBody();
            course.setStudents(count.intValue());
            return course;
        } else {
            throw new CourseNotFoundException("Course not found");
        }
    }

    // Get top performing course
    @Override
    public Course getTopPerformingCourse() {
        List<Course> allCourses = courseRepository.findAll();

        if (allCourses.isEmpty()) {
            throw new CourseNotFoundException("No courses found");
        }

        Course topCourse = allCourses.get(0);

        for (Course course : allCourses) {
            if (course.getStudents() > topCourse.getStudents()) {
                topCourse = course;
            } else if (course.getStudents() == topCourse.getStudents()) {
                if (course.getRating() > topCourse.getRating()) {
                    topCourse = course;
                }
            }
        }

        return topCourse;
    }
    // Get instructor overall stats (course count & student count)
    @Override
    public Map<String, Object> getInstructorOverallCourseCountAndStudentCount(Long instructorId) {
        Optional<List<Course>> coursesOptional = courseRepository.findAllCourseByInstructorId(instructorId);
        if (coursesOptional.isPresent()) {
            List<Course> courses = coursesOptional.get();
            int courseCount = courses.size();
            int studentCount = 0;
            double totalRating = 0.0;
            int ratingCount = 0;

            for (Course course : courses) {
                studentCount += course.getStudents();


                totalRating += course.getRating();
                ratingCount++;

            }

            double avgRating = ratingCount > 0 ? totalRating / ratingCount : 0.0;

            Map<String, Object> result = new HashMap<>();
            result.put("courseCount", courseCount);
            result.put("studentCount", studentCount);
            result.put("averageRating", avgRating);

            return result;

        } else {
            throw new CourseNotFoundException("Course not found with instructor id: " + instructorId);
        }
    }



    // Get course by Name
    @Override
    public Course findCourseByName(String courseName) {
        Optional<Course> courseOpt = courseRepository.findCourseByCourseName(courseName);
        if (courseOpt.isPresent()) {
            Course course = courseOpt.get();
            Long count = enrollmentFeign.getEnrollmentCount(course.getCourseId()).getBody();

            course.setStudents(0);

            return course;
        } else {
            throw new CourseNotFoundException("Course not found with name: " + courseName);
        }
    }



    // Get all courses by instructor ID
    @Override
    public List<Course> findCoursesByInstructorId(Long instructorId) {
        Optional<List<Course>> coursesOpt = courseRepository.findAllCourseByInstructorId(instructorId);

        if (coursesOpt.isPresent()) {
            List<Course> courses = coursesOpt.get();
            for (Course course : courses) {
                Long count = enrollmentFeign.getEnrollmentCount(course.getCourseId()).getBody();
                if (count != null) {
                    course.setStudents(count.intValue());
                } else {
                    course.setStudents(0);
                }
            }

            return courses;
        } else {
            throw new CourseNotFoundException("No courses found for instructor with ID: " + instructorId);
        }
    }



    //Get Course Name by Instrucor ID
    @Override
    public List<String> findCourseNamesByInstructorId(Long instructorId) {
        Optional<List<Course>> coursesOptional = courseRepository.findAllCourseByInstructorId(instructorId);

        if (!coursesOptional.isPresent()) {
            throw new CourseNotFoundException("No courses found for instructor with ID: " + instructorId);
        }

        List<Course> courses = coursesOptional.get();
        List<String> courseNames = new ArrayList<>();

        for (Course course : courses) {
            courseNames.add(course.getCourseName());
        }

        return courseNames;
    }


    //GET course name by cours id
    @Override
    public String findCourseNameById(String courseId) {
        Optional<Course> existingCourse = courseRepository.findById(courseId);
        if (existingCourse.isPresent()) {
            Course course = existingCourse.get();
            return course.getCourseName();
        } else {
            throw new CourseNotFoundException("Course not found with ID: " + courseId);
        }
    }

    //get all course rating
    @Override
    public List<Float> getAllCourseRating() {
        List<Course> courses = courseRepository.findAll();
        List<Float> ratings = new ArrayList<>();

        for (Course course : courses) {
            ratings.add(course.getRating());
        }

        return ratings;
    }

    //get course count by instructor id
    @Override
    public long getCourseCountByInstructorId(Long instructorId, String status) {
        if (status == null || status.trim().isEmpty()) {
            status = "approved"; // default value
        }

        Long count = courseRepository.getCourseCountByInstructorId(instructorId, status);
        return count != null ? count : 0L; // Prevent NPE
    }

    //                                   POST METHODS

//    create the course
    @Override
    public Course createCourse(Course course) {
        course.setCreatedAt(new Date());
        course.setUpdatedAt(course.getCreatedAt());
        return courseRepository.save(course);
    }

//    @Override
//    public Course createCourse(Course course) {
//        // Set created/updated dates
//        course.setCreatedAt(new Date());
//        course.setUpdatedAt(course.getCreatedAt());
//
//        try {
//            Instructor profile = instructorFeign.getInstructorProfile(course.getInstructorId());
//            if (profile != null) {
//                course.setInstructorName(profile.getName());
//            } else {
//                course.setInstructorName("Unknown Instructor");
//            }
//        } catch (Exception e) {
//            course.setInstructorName("Unavailable");
//        }
//
//        return courseRepository.save(course);
//    }


    //                                       PUT METHODS

    // update the course by course id
    @Override
    public Course updateCourse(String courseId, Course updatedCourse) {
        Optional<Course> existingCourseOpt = courseRepository.findById(courseId);
        if (existingCourseOpt.isEmpty()) {
            throw new CourseNotFoundException("Course not found with ID: " + courseId);
        }
        Course existingCourse = existingCourseOpt.get();

        updateTopLevelFields(existingCourse, updatedCourse);
        updateNestedObjects(existingCourse, updatedCourse);

        if (updatedCourse.getCourseSession() != null) {
            updateCourseSessions(existingCourse, updatedCourse.getCourseSession());
        }

        existingCourse.setNoOfSessions(existingCourse.getCourseSession().size());
        existingCourse.setUpdatedAt(new Date());

        return courseRepository.save(existingCourse);
    }


    //update the course rating by id
    @Override
    public Course updateCourseRating(String courseId, Float rating) {
        Optional<Course> existingCourse = courseRepository.findById(courseId);
        if (existingCourse.isPresent()) {
            Course course = existingCourse.get();
            course.setRating(rating);
            return courseRepository.save(course);
        } else {
            throw new CourseNotFoundException("Course not found with id: " + courseId);
        }
    }

    //                              PATCH METHODS

    // update the course status by id
    public Course updateCourseStatus(String courseId, String status) {
        Optional<Course> existingCourse = courseRepository.findById(courseId);
        if (existingCourse.isPresent()) {
            Course course = existingCourse.get();
            course.setStatus(status);
            course.setUpdatedAt(new Date());
            return courseRepository.save(course);
        } else {
            throw new CourseNotFoundException("Course not found with id: " + courseId);
        }
    }

    //                            DELETE METHODS

    //delete the course by id
    @Override
    public Course deleteCourse(String courseId) {
        Optional<Course> course = courseRepository.findById(courseId);
        if (course.isPresent()) {
            Course courseToDelete = course.get();
            courseRepository.delete(courseToDelete);
            return courseToDelete;
        } else {
            throw new CourseNotFoundException("Course not found with ID: " + courseId);
        }
    }

    //                            HELPER METHODS

    private void updateTopLevelFields(Course existing, Course updated) {
        if (updated.getCourseName() != null) {
            existing.setCourseName(updated.getCourseName());
        }
        if (updated.getLevel() != null) {
            existing.setLevel(updated.getLevel());
        }
        if (updated.getLanguage() != null) {
            existing.setLanguage(updated.getLanguage());
        }
        if (updated.getTotalNoHours() != null) {
            existing.setTotalNoHours(updated.getTotalNoHours());
        }
        if (updated.getPrice() != null) {
            existing.setPrice(updated.getPrice());
        }

        existing.setCertification(updated.isCertification());
        existing.setPdfAvailable(updated.isPdfAvailable());

        if (updated.getVideoFile() != null) {
            existing.setVideoFile(updated.getVideoFile());
        }
        if (updated.getImageFile() != null) {
            existing.setImageFile(updated.getImageFile());
        }
        if (updated.getStatus() != null) {
            existing.setStatus(updated.getStatus());
        }
    }

    private void updateNestedObjects(Course existing, Course updated) {
        if (updated.getAboutCourse() != null) {
            existing.setAboutCourse(updated.getAboutCourse());
        }

        if (updated.getOutcome() != null) {
            existing.setOutcome(updated.getOutcome());
        }
    }

    private void updateCourseSessions(Course existingCourse, List<CourseSession> updatedSessions) {
        Map<String, CourseSession> existingSessionsMap = new HashMap<>();
        for (CourseSession session : existingCourse.getCourseSession()) {
            existingSessionsMap.put(session.getId(), session);
        }

        List<CourseSession> mergedSessions = new ArrayList<>();

        for (CourseSession updatedSession : updatedSessions) {
            if (updatedSession.getId() != null && existingSessionsMap.containsKey(updatedSession.getId())) {
                CourseSession existingSession = existingSessionsMap.get(updatedSession.getId());
                updateSession(existingSession, updatedSession);
                mergedSessions.add(existingSession);
                existingSessionsMap.remove(updatedSession.getId());
            } else {
                mergedSessions.add(updatedSession);
            }
        }

        existingCourse.setCourseSession(mergedSessions);
    }

    private void updateSession(CourseSession existing, CourseSession updated) {
        if (updated.getSession() != null) {
            existing.setSession(updated.getSession());
        }
        if (updated.getModuleDescription() != null) {
            existing.setModuleDescription(updated.getModuleDescription());
        }

        if (updated.getContent() != null) {
            updateSessionContent(existing, updated.getContent());
        }
    }

    private void updateSessionContent(CourseSession session, List<Content> updatedContent) {
        Map<String, Content> existingContentMap = new HashMap<>();
        for (Content content : session.getContent()) {
            existingContentMap.put(content.getId(), content);
        }

        List<Content> mergedContent = new ArrayList<>();

        for (Content updatedItem : updatedContent) {
            if (updatedItem.getId() != null && existingContentMap.containsKey(updatedItem.getId())) {
                Content existingItem = existingContentMap.get(updatedItem.getId());
                updateContentItem(existingItem, updatedItem);
                mergedContent.add(existingItem);
                existingContentMap.remove(updatedItem.getId());
            } else {
                mergedContent.add(updatedItem);
            }
        }

        session.setContent(mergedContent);
    }

    private void updateContentItem(Content existing, Content updated) {
        if (updated.getTitle() != null) {
            existing.setTitle(updated.getTitle());
        }
        if (updated.getType() != null) {
            existing.setType(updated.getType());
        }
        if (updated.getUrl() != null) {
            existing.setUrl(updated.getUrl());
        }
        if (updated.getDescription() != null) {
            existing.setDescription(updated.getDescription());
        }
        if (updated.getDuration() != null) {
            existing.setDuration(updated.getDuration());
        }

        if ("quiz".equals(updated.getType())) {
            existing.setQuizConfig(updated.getQuizConfig());
            existing.setCodingConfig(null);
        } else if ("coding".equals(updated.getType())) {
            existing.setCodingConfig(updated.getCodingConfig());
            existing.setQuizConfig(null);
        } else {
            existing.setQuizConfig(null);
            existing.setCodingConfig(null);
        }
    }
}