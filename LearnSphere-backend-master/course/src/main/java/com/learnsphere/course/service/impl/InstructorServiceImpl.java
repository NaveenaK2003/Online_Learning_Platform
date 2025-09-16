package com.learnsphere.course.service.impl;

import com.learnsphere.course.dto.*;
import com.learnsphere.course.entity.Course;
import com.learnsphere.course.entity.Content;
import com.learnsphere.course.entity.CourseSession;
import com.learnsphere.course.feign.EnrollmentFeign;
import com.learnsphere.course.feign.UserFeign;
import com.learnsphere.course.repository.CourseRepository;
import com.learnsphere.course.service.CourseService;
import com.learnsphere.course.service.InstructorService;
import com.learnsphere.course.util.CourseNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class InstructorServiceImpl implements InstructorService {

    private CourseService courseService;
    private CourseRepository courseRepository;
    private EnrollmentFeign enrollmentFeign;
    private UserFeign userFeign;

    @Autowired
    public InstructorServiceImpl(CourseService courseService, CourseRepository courseRepository,
                                 EnrollmentFeign enrollmentFeign, UserFeign userFeign) {
        this.courseService = courseService;
        this.courseRepository = courseRepository;
        this.enrollmentFeign = enrollmentFeign;
        this.userFeign = userFeign;
    }

    @Override
    public InstructorCourseResponse getInstructorCourseData(String courseId) {
        try {
            System.out.println("Service: Fetching course data for courseId: " + courseId);

            // Get course - this might throw CourseNotFoundException
            Course course = courseService.getCourseById(courseId);
            if (course == null) {
                System.out.println("Course is null for courseId: " + courseId);
                throw new CourseNotFoundException("Course not found with id: " + courseId);
            }

            System.out.println("Found course: " + course.getCourseName());

            // Get enrollments with null safety
            List<Enrollment> enrollments = new ArrayList<>();
            try {
                ResponseEntity<List<Enrollment>> enrollmentsResponse = enrollmentFeign.getAllEnrollement(courseId);
                if (enrollmentsResponse != null && enrollmentsResponse.getBody() != null) {
                    enrollments = enrollmentsResponse.getBody();
                    System.out.println("Found " + enrollments.size() + " enrollments");
                } else {
                    System.out.println("No enrollments found or null response");
                }
            } catch (Exception e) {
                System.err.println("Error fetching enrollments: " + e.getMessage());
                // Continue with empty enrollments list
            }

            // Calculate metrics with null safety
            long totalEnrolledStudents = enrollments.size();
            double completionRate = calculateCompletionRate(enrollments);

            // Safe rating conversion
            double averageRating = 0.0;
            if (course.getRating() != 0) {
                averageRating = course.getRating();
            }

            int totalReviews = 481798; // Mock data
            int totalSessions = course.getNoOfSessions() != 0 ? course.getNoOfSessions() : 0;
            String totalHours = course.getTotalNoHours() != null ? course.getTotalNoHours() : "0";
            int totalContent = calculateTotalContent(course);

            // Convert course sessions to modules with null safety
            List<InstructorCourseResponse.CourseModule> modules = convertToModules(course);

            System.out.println("Successfully created course response");

            return new InstructorCourseResponse(
                    courseId,
                    course.getCourseName(),
                    course.getStatus(),
                    totalEnrolledStudents,
                    completionRate,
                    averageRating,
                    totalReviews,
                    totalSessions,
                    totalHours,
                    totalContent,
                    "N/A", // Last 7 days students
                    "+3%", // Last 7 days completion rate
                    modules
            );

        } catch (Exception e) {
            System.err.println("Error in getInstructorCourseData: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Override
    public List<InstructorStudentResponse> getCourseStudents(String courseId) {
        try {
            System.out.println("Service: Fetching students for courseId: " + courseId);

            // Verify course exists
            Course course = courseService.getCourseById(courseId);
            if (course == null) {
                throw new CourseNotFoundException("Course not found with id: " + courseId);
            }

            // Get enrollments with error handling
            List<Enrollment> enrollments = new ArrayList<>();
            try {
                ResponseEntity<List<Enrollment>> enrollmentsResponse = enrollmentFeign.getAllEnrollement(courseId);
                if (enrollmentsResponse != null && enrollmentsResponse.getBody() != null) {
                    enrollments = enrollmentsResponse.getBody();
                }
            } catch (Exception e) {
                System.err.println("Error fetching enrollments for students: " + e.getMessage());
                return new ArrayList<>();
            }

            if (enrollments.isEmpty()) {
                System.out.println("No enrollments found for courseId: " + courseId);
                return new ArrayList<>();
            }

            List<String> userIds = enrollments.stream()
                    .map(Enrollment::getUserId)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());

            Map<String, Map<String, Object>> userDetails = createMockUserDetails(userIds);

            return enrollments.stream()
                    .filter(enrollment -> enrollment != null && enrollment.getUserId() != null)
                    .map(enrollment -> {
                        Map<String, Object> userDetail = userDetails.get(enrollment.getUserId());
                        return new InstructorStudentResponse(
                                enrollment.getEnrollmentId(),
                                enrollment.getUserId(),
                                (String) userDetail.get("username"),
                                (String) userDetail.get("email"),
                                enrollment.getProgress() != null ? enrollment.getProgress() : 0.0,
                                enrollment.getLastAccessed(),
                                calculateAssignmentsCompleted(enrollment),
                                calculateTotalAssignments(course),
                                calculateGrade(enrollment.getProgress() != null ? enrollment.getProgress() : 0.0),
                                enrollment.getStatus(),
                                enrollment.getEnrollmentDate()
                        );
                    })
                    .collect(Collectors.toList());

        } catch (Exception e) {
            System.err.println("Error in getCourseStudents: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Override
    public List<InstructorAssignmentResponse> getCourseAssignments(String courseId) {
        try {
            System.out.println("Service: Fetching assignments for courseId: " + courseId);

            Course course = courseService.getCourseById(courseId);
            if (course == null) {
                throw new CourseNotFoundException("Course not found with id: " + courseId);
            }

            List<InstructorAssignmentResponse> assignments = new ArrayList<>();

            // Extract assignments from course content with null safety
            if (course.getCourseSession() != null) {
                for (CourseSession session : course.getCourseSession()) {
                    if (session != null && session.getContent() != null) {
                        for (Content content : session.getContent()) {
                            if (content != null && content.getType() != null) {
                                String type = content.getType().toLowerCase();
                                if ("assignment".equals(type) || "quiz".equals(type) || "project".equals(type)) {
                                    assignments.add(new InstructorAssignmentResponse(
                                            content.getId(),
                                            content.getTitle() != null ? content.getTitle() : "Untitled",
                                            content.getDescription() != null ? content.getDescription() : "",
                                            content.getType(),
                                            50, // Mock total submissions
                                            45, // Mock submitted count
                                            45, // Mock auto-evaluated count
                                            85.0, // Mock average grade
                                            content.getDuration() != null ? content.getDuration() : "N/A",
                                            "active"
                                    ));
                                }
                            }
                        }
                    }
                }
            }

            System.out.println("Found " + assignments.size() + " assignments");
            return assignments;

        } catch (Exception e) {
            System.err.println("Error in getCourseAssignments: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Override
    public Resource exportCourseData(String courseId) {
        try {
            System.out.println("Service: Exporting data for courseId: " + courseId);

            Course course = courseService.getCourseById(courseId);
            if (course == null) {
                throw new CourseNotFoundException("Course not found with id: " + courseId);
            }

            // Get all data for export
            InstructorCourseResponse courseData = getInstructorCourseData(courseId);
            List<InstructorStudentResponse> students = getCourseStudents(courseId);
            List<InstructorAssignmentResponse> assignments = getCourseAssignments(courseId);

            // Create CSV content
            StringBuilder csvContent = new StringBuilder();
            csvContent.append("Course Export Data\n");
            csvContent.append("Course: ").append(course.getCourseName() != null ? course.getCourseName() : "Unknown").append("\n");
            csvContent.append("Total Students: ").append(courseData.getTotalEnrolledStudents()).append("\n");
            csvContent.append("Completion Rate: ").append(courseData.getCompletionRate()).append("%\n");
            csvContent.append("Average Rating: ").append(courseData.getAverageRating()).append("\n\n");

            // Students data
            csvContent.append("Students\n");
            csvContent.append("Enrollment ID,User ID,Username,Email,Progress,Last Activity,Assignments Completed,Total Assignments,Grade,Status,Enrollment Date\n");
            for (InstructorStudentResponse student : students) {
                csvContent.append(String.format("%s,%s,%s,%s,%.2f,%s,%d,%d,%s,%s,%s\n",
                        nvl(student.getEnrollmentId()),
                        nvl(student.getUserId()),
                        nvl(student.getUsername()),
                        nvl(student.getEmail()),
                        student.getProgress(),
                        nvl(student.getLastActivity()),
                        student.getAssignmentsCompleted(),
                        student.getTotalAssignments(),
                        nvl(student.getGrade()),
                        nvl(student.getStatus()),
                        nvl(student.getEnrollmentDate())
                ));
            }

            csvContent.append("\nAssignments\n");
            csvContent.append("Assignment ID,Title,Description,Type,Total Submissions,Submitted Count,Auto Evaluated Count,Average Grade,Duration,Status\n");
            for (InstructorAssignmentResponse assignment : assignments) {
                csvContent.append(String.format("%s,%s,%s,%s,%d,%d,%d,%.2f,%s,%s\n",
                        nvl(assignment.getAssignmentId()),
                        nvl(assignment.getTitle()),
                        nvl(assignment.getDescription()),
                        nvl(assignment.getType()),
                        assignment.getTotalSubmissions(),
                        assignment.getSubmittedCount(),
                        assignment.getAutoEvaluatedCount(),
                        assignment.getAverageGrade(),
                        nvl(assignment.getDuration()),
                        nvl(assignment.getStatus())
                ));
            }

            System.out.println("CSV export created successfully");
            return new ByteArrayResource(csvContent.toString().getBytes());

        } catch (Exception e) {
            System.err.println("Error in exportCourseData: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // Helper method for null value handling
    private String nvl(Object value) {
        return value != null ? value.toString() : "";
    }

    // Helper methods with improved null safety
    private double calculateCompletionRate(List<Enrollment> enrollments) {
        if (enrollments == null || enrollments.isEmpty()) {
            return 0.0;
        }

        long completedCount = enrollments.stream()
                .filter(Objects::nonNull)
                .filter(e -> e.getProgress() != null && e.getProgress() >= 100.0)
                .count();

        return (double) completedCount / enrollments.size() * 100;
    }

    private int calculateTotalContent(Course course) {
        int totalContent = 0;
        if (course != null && course.getCourseSession() != null) {
            for (CourseSession session : course.getCourseSession()) {
                if (session != null && session.getContent() != null) {
                    totalContent += session.getContent().size();
                }
            }
        }
        return totalContent;
    }

    private List<InstructorCourseResponse.CourseModule> convertToModules(Course course) {
        List<InstructorCourseResponse.CourseModule> modules = new ArrayList<>();

        if (course != null && course.getCourseSession() != null) {
            for (CourseSession session : course.getCourseSession()) {
                if (session != null) {
                    List<InstructorCourseResponse.CourseContent> contents = new ArrayList<>();

                    if (session.getContent() != null) {
                        for (Content content : session.getContent()) {
                            if (content != null) {
                                contents.add(new InstructorCourseResponse.CourseContent(
                                        content.getId(),
                                        content.getTitle(),
                                        content.getType(),
                                        content.getDuration(),
                                        content.getDescription(),
                                        content.getUrl()
                                ));
                            }
                        }
                    }

                    modules.add(new InstructorCourseResponse.CourseModule(
                            session.getId(),
                            session.getSession(),
                            session.getModuleDescription(),
                            contents
                    ));
                }
            }
        }

        return modules;
    }

    private Map<String, Map<String, Object>> createMockUserDetails(List<String> userIds) {
        Map<String, Map<String, Object>> userDetails = new HashMap<>();

        for (String userId : userIds) {
            if (userId != null) {
                Map<String, Object> userDetail = new HashMap<>();
                userDetail.put("username", "user_" + userId);
                userDetail.put("email", "user_" + userId + "@example.com");
                userDetails.put(userId, userDetail);
            }
        }

        return userDetails;
    }

    private int calculateAssignmentsCompleted(Enrollment enrollment) {
        if (enrollment == null || enrollment.getProgress() == null) {
            return 0;
        }
        return (int) (enrollment.getProgress() / 10.0);
    }

    private int calculateTotalAssignments(Course course) {
        int totalAssignments = 0;
        if (course != null && course.getCourseSession() != null) {
            for (CourseSession session : course.getCourseSession()) {
                if (session != null && session.getContent() != null) {
                    for (Content content : session.getContent()) {
                        if (content != null && content.getType() != null) {
                            String type = content.getType().toLowerCase();
                            if ("assignment".equals(type) || "quiz".equals(type) || "project".equals(type)) {
                                totalAssignments++;
                            }
                        }
                    }
                }
            }
        }
        return totalAssignments;
    }

    private String calculateGrade(double progress) {
        if (progress >= 90) return "A+";
        else if (progress >= 85) return "A";
        else if (progress >= 80) return "A-";
        else if (progress >= 75) return "B+";
        else if (progress >= 70) return "B";
        else if (progress >= 65) return "B-";
        else if (progress >= 60) return "C+";
        else if (progress >= 55) return "C";
        else if (progress >= 50) return "C-";
        else return "F";
    }
}