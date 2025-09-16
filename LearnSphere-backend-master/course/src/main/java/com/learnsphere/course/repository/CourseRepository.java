package com.learnsphere.course.repository;

import com.learnsphere.course.entity.Course;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;


@Repository
public interface CourseRepository extends MongoRepository<Course, String> {
    Page<Course> findByStatus(String status, Pageable pageable);
    @Query("{}")
    Page<Course> findByWithoutStatus( Pageable pageable);

    Optional<Course> findCourseByCourseName(String courseName);

    Optional<List<Course>> findAllCourseByInstructorId(Long instructorId);
    Long countByStatus(String status);
    @Query(value = "{ 'instructorId': ?0, 'status': ?1 }", count = true)
    Long getCourseCountByInstructorId(Long instructorId, String status);

}
