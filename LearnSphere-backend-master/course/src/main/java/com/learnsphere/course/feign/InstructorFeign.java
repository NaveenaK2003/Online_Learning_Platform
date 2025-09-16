package com.learnsphere.course.feign;


import com.learnsphere.course.dto.Instructor;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "LEARNSPHERE")
public interface InstructorFeign {

    @GetMapping("/api/learnsphere/instructors/profile")
    Instructor getInstructorProfile(@RequestParam("id") Long id);

}
