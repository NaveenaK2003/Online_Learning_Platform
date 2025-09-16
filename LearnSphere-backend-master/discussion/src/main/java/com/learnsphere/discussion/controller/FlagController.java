package com.learnsphere.discussion.controller;


import com.learnsphere.discussion.dto.FlaggedDiscussionDTO;
import com.learnsphere.discussion.entity.DiscussionPost;
import com.learnsphere.discussion.entity.Flag;
import com.learnsphere.discussion.service.FlagService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/flags")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5176", "http://localhost:3000"}, allowCredentials = "true")
public class FlagController {
    @Autowired

    private FlagService flagService;

    @PostMapping("/flag/{userId}/{courseId}/{discussionId}")
    public ResponseEntity<Flag> createFlag(@PathVariable String userId, @PathVariable String courseId, @PathVariable String discussionId, @RequestBody Flag flag) {
        Flag createdFlag = flagService.createFlag(userId, courseId, discussionId, flag);
        return ResponseEntity.ok(createdFlag);
    }

    @GetMapping("/getAll")
    public ResponseEntity<List<Flag>> getAllFlags() {
        return ResponseEntity.ok(flagService.getAllFlags());
    }

    @GetMapping("/discussion/{discussionId}")
    public ResponseEntity<List<Flag>> getFlagsByDiscussionId(@PathVariable String discussionId) {
        return ResponseEntity.ok(flagService.getFlagsByDiscussionId(discussionId));
    }

    // @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/flagged-discussions")
    public ResponseEntity<List<FlaggedDiscussionDTO>> getFlaggedForAdmin() {
        return ResponseEntity.ok(flagService.getFlaggedDiscussionsForAdmin());
    }

}
