package com.learnsphere.discussion.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.learnsphere.discussion.entity.Comments;
import com.learnsphere.discussion.entity.DiscussionPost;
import com.learnsphere.discussion.service.CloudinaryService;
import com.learnsphere.discussion.service.DiscussionPostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/discussions")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5176", "http://localhost:3000"}, allowCredentials = "true")
public class DiscussionPostController {

    @Autowired
    private DiscussionPostService discussionService;
    @Autowired
    private CloudinaryService cloudinaryService;

    @PostMapping(value = "/create/{userId}/{courseId}", consumes = "multipart/form-data")
    public ResponseEntity<DiscussionPost> createDiscussion(
            @PathVariable String userId,
            @PathVariable String courseId,
            @RequestPart("post") String postJson,
            @RequestPart(value = "image", required = false) MultipartFile image,
            @RequestPart(value = "pdf", required = false) MultipartFile pdf
    ) throws IOException {

        // Parse JSON string to DiscussionPost
        ObjectMapper mapper = new ObjectMapper();
        DiscussionPost post = mapper.readValue(postJson, DiscussionPost.class);

        // Upload image if present
        if (image != null && !image.isEmpty()) {
            String imageUrl = cloudinaryService.uploadFile(image);
            post.setImage(imageUrl);
        } else {
            post.setImage(null);
        }

        // Upload pdf if present
        if (pdf != null && !pdf.isEmpty()) {
            String pdfUrl = cloudinaryService.uploadFile(pdf);
            post.setPdfUrl(pdfUrl);
        } else {
            post.setPdfUrl(null);
        }

        post.setUserId(userId);
        post.setCourseId(courseId);
        post.setCreatedAt(LocalDateTime.now());

        DiscussionPost createdPost = discussionService.createDiscussion(userId, courseId, post);
        return ResponseEntity.ok(createdPost);
    }


    @PutMapping("/addComment/{discussionId}")
    public ResponseEntity<DiscussionPost> updateDiscussion(
            @PathVariable String discussionId,
            @RequestBody Comments comment) {
        DiscussionPost updatedPost = discussionService.updateDiscussion(discussionId, comment);
        return ResponseEntity.ok(updatedPost);
    }

    // Add a nested reply
    @PutMapping("/addnestedreply/{discussionId}/{parentReplyId}")
    public ResponseEntity<DiscussionPost> addNestedReply(
            @PathVariable String discussionId,
            @PathVariable String parentReplyId,
            @RequestBody Comments nestedReply) {
        DiscussionPost updatedPost = discussionService.addDeepNestedReply(discussionId, parentReplyId, nestedReply);
        return ResponseEntity.ok(updatedPost);
    }

    @GetMapping("/getall")
    public ResponseEntity<List<DiscussionPost>> getAllDiscussions(@RequestParam String courseId) {
        return ResponseEntity.ok(discussionService.getAllDiscussions(courseId));
    }


    @GetMapping("/{discussionId}")
    public ResponseEntity<DiscussionPost> getDiscussionById(@PathVariable String discussionId) {
        return ResponseEntity.ok(discussionService.getDiscussionById(discussionId));
    }

    @DeleteMapping("/{discussionId}")
    public ResponseEntity<String> deleteDiscussion(@PathVariable String discussionId) {
        discussionService.deleteDiscussion(discussionId);
        return ResponseEntity.ok("Discussion with ID " + discussionId + " has been removed.");
    }

    @PutMapping("/{discussionId}/upvote")
    public ResponseEntity<?> upvoteDiscussion(
            @PathVariable String discussionId,
            @RequestParam String userId) {
        try {
            DiscussionPost updatedPost = discussionService.upvote(discussionId, userId);
            return ResponseEntity.ok(updatedPost);
        } catch (IllegalStateException e) {
            // User already upvoted
            return ResponseEntity.status(HttpStatus.CONFLICT).body("User has already upvoted this post");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to upvote discussion");
        }
    }
}


