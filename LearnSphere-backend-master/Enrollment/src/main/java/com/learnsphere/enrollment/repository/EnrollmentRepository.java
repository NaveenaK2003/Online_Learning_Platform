package com.learnsphere.enrollment.repository;

import com.learnsphere.enrollment.entity.Enrollment;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository extends MongoRepository<Enrollment, String> {
    Enrollment findByEnrollmentId(String enrollmentId);

    List<Enrollment> findByUserId(String userId);

    Optional<Enrollment> findByUserIdAndCourseId(String userId, String courseId);

    List<Enrollment> findByCourseId(String courseId);
    long countByCourseId(String courseId);

}
