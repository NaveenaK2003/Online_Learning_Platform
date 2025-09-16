package com.learnsphere.course.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import java.util.Map;

@FeignClient(name = "USER-SERVICE")
public interface UserFeign {

    @GetMapping("/api/users/{userId}")
    ResponseEntity<Map<String, Object>> getUserById(@PathVariable("userId") String userId);

    @GetMapping("/api/users/bulk")
    ResponseEntity<List<Map<String, Object>>> getUsersByIds(@PathVariable("userIds") List<String> userIds);
}