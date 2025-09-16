package com.learnsphere.course.service;


import com.learnsphere.course.dto.InstructorAssignmentResponse;
import com.learnsphere.course.dto.InstructorCourseResponse;
import com.learnsphere.course.dto.InstructorStudentResponse;
import org.springframework.core.io.Resource;


import java.util.List;

public interface InstructorService {

    // Course data
    InstructorCourseResponse getInstructorCourseData(String courseId);

    // Students
    List<InstructorStudentResponse> getCourseStudents(String courseId);

    // Assignments
    List<InstructorAssignmentResponse> getCourseAssignments(String courseId);

    // Export
    Resource exportCourseData(String courseId);
}