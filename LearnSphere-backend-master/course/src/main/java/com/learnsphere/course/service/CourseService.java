package com.learnsphere.course.service;

import com.learnsphere.course.entity.Course;
import org.springframework.data.domain.Page;
import java.util.List;
import java.util.Map;

public interface CourseService {

    //                               GET METHOD
    Page<Course> getCourses(int page, int size, String status);
    Page<Course>getCoursesWithoutStatus(int page,int size);
    Long getCourseCount(String status);
    Course getCourseById(String courseId);
    Course getTopPerformingCourse();
    Course findCourseByName(String courseName);
    Map<String,Object> getInstructorOverallCourseCountAndStudentCount(Long instructorId);
    List<Course> findCoursesByInstructorId(Long instructorId);
    List<String> findCourseNamesByInstructorId(Long instructorId);
    String findCourseNameById(String courseId);
    List<Float> getAllCourseRating();
    long getCourseCountByInstructorId(Long instructorId, String status);

    //                                POST METHOD
    Course createCourse(Course course);

    //                                 PUT METHOD
    Course updateCourse(String courseId, Course course);

    //                                 PATCH METHOD
    Course updateCourseStatus(String courseId, String status);
    Course updateCourseRating(String courseId, Float rating);

    //                               DELETE METHOD
    Course deleteCourse(String courseId);
}