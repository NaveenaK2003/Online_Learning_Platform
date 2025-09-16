package com.learnsphere.announcement.feignclient;

import com.learnsphere.announcement.dto.CourseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "COURSE-SERVICE")
public interface CourseClient {
    @GetMapping("/api/v1/courses/instructor/{instructorId}/names")
    List<String> getCoursesByInstructor(@PathVariable("instructorId") Long instructorId);
}
