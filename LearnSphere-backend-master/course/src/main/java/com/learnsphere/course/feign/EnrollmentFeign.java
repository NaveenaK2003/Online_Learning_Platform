package com.learnsphere.course.feign;


import com.learnsphere.course.dto.Enrollment;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "ENROLLMENT-SERVICE")
public interface EnrollmentFeign {

    @GetMapping("/api/enrollments/getallenrollement/course/{id}")
    public ResponseEntity<List<Enrollment>> getAllEnrollement(@PathVariable("id") String id);

    @GetMapping("/api/enrollments/getenrollmentcount/course/{id}")
    public ResponseEntity<Long> getEnrollmentCount(@PathVariable("id") String id);
}
