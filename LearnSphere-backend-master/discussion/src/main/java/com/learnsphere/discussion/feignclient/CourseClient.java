package com.learnsphere.discussion.feignclient;

import com.learnsphere.discussion.dto.CourseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient("COURSE-SERVICE")
public interface CourseClient {
    @GetMapping("/api/courses/{courseId}/name")
    CourseDTO getCourseName(@PathVariable String courseId);
}
