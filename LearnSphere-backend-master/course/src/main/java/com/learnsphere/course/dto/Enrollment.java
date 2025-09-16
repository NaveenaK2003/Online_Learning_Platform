package com.learnsphere.course.dto;



import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.time.LocalDateTime;
import java.util.List;
//@FeignClient(name = "ENROLLMENT-SERVICE")

@Data
@AllArgsConstructor
@NoArgsConstructor
public class Enrollment
{

    private String enrollmentId;
    private String userId;
    private String courseId;
    private LocalDateTime enrollmentDate;
    private String status; // "ACTIVE", "COMPLETED", "DROPPED"
    private LocalDateTime lastAccessed;
    private Double progress; // 0.0 to 100.0

}