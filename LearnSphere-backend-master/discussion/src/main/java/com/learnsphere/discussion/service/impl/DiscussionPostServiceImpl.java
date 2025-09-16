package com.learnsphere.discussion.service.impl;


import com.learnsphere.discussion.entity.Comments;
import com.learnsphere.discussion.entity.DiscussionPost;
import com.learnsphere.discussion.entity.Flag;
import com.learnsphere.discussion.exception.ResourceNotFoundException;
import com.learnsphere.discussion.repository.DiscussionPostRepository;
import com.learnsphere.discussion.repository.FlagRepository;
import com.learnsphere.discussion.service.DiscussionPostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class DiscussionPostServiceImpl implements DiscussionPostService {

    @Autowired
    private DiscussionPostRepository discussionRepo;

    @Autowired
    private FlagRepository flagRepository;

    @Override
    public DiscussionPost createDiscussion(String userId, String courseId, DiscussionPost post) {
        post.setUserId(userId);
        post.setCourseId(courseId);
        post.setCreatedAt(LocalDateTime.now());
        post.setUpvoteCount(0);
        
        // Set user name if provided in the post data
        if (post.getUserName() == null || post.getUserName().isEmpty()) {
            // You can fetch user name from user service here if needed
            post.setUserName("User " + userId); // Default fallback
        }
        
        return discussionRepo.save(post);
    }

    @Override
    public DiscussionPost updateDiscussion(String discussionId, Comments newComment) {
        DiscussionPost post = discussionRepo.findById(discussionId)
                .orElseThrow(() -> new NoSuchElementException("Discussion not found with ID: " + discussionId));

        newComment.setRepliedAt(LocalDateTime.now());
        if (post.getReplies() == null) {
            post.setReplies(new ArrayList<>());
        }
        post.getReplies().add(newComment);
        return discussionRepo.save(post);
    }

    @Override
    public DiscussionPost addDeepNestedReply(String discussionId, String parentReplyId, Comments nestedReply) {
        DiscussionPost post = discussionRepo.findById(discussionId)
                .orElseThrow(() -> new NoSuchElementException("Discussion not found with ID: " + discussionId));

        boolean replyAdded = addNestedReplyRecursive(post.getReplies(), parentReplyId, nestedReply);
        if (!replyAdded) {
            throw new NoSuchElementException("Parent reply with ID " + parentReplyId + " not found");
        }

        return discussionRepo.save(post);
    }

    private boolean addNestedReplyRecursive(List<Comments> comments, String parentReplyId, Comments nestedReply) {
        if (comments == null) return false;

        for (Comments comment : comments) {
            if (comment.getReplyId().equals(parentReplyId)) {
                if (comment.getNestedReplies() == null) {
                    comment.setNestedReplies(new ArrayList<>());
                }
                nestedReply.setRepliedAt(LocalDateTime.now());
                comment.getNestedReplies().add(nestedReply);
                return true;
            }
            if (addNestedReplyRecursive(comment.getNestedReplies(), parentReplyId, nestedReply)) {
                return true;
            }
        }

        return false;
    }

    @Override
    public DiscussionPost upvote(String discussionId, String userId) {
        DiscussionPost post = discussionRepo.findById(discussionId)
                .orElseThrow(() -> new NoSuchElementException("Discussion not found with ID: " + discussionId));

        if (post.getUpvotedUserIds().contains(userId)) {
            throw new IllegalStateException("User has already upvoted this post");
        }

        post.getUpvotedUserIds().add(userId);
        post.setUpvoteCount(post.getUpvoteCount() + 1);
        return discussionRepo.save(post);
    }



    @Override
    public List<DiscussionPost> getAllDiscussions(String courseId) {
        List<DiscussionPost> discussions = discussionRepo.findByCourseId(courseId);
        if (discussions.isEmpty()) {
            throw new NoSuchElementException("No discussions found for course ID: " + courseId);
        }
        return discussions;
    }


    @Override
    public DiscussionPost getDiscussionById(String discussionId) {
        return discussionRepo.findById(discussionId)
                .orElseThrow(() -> new NoSuchElementException("Discussion not found with ID: " + discussionId));
    }

    @Override
    public void deleteDiscussion(String discussionId) {
        if (!discussionRepo.existsById(discussionId)) {
            throw new ResourceNotFoundException("Discussion not found with ID: " + discussionId);
        }

        discussionRepo.deleteById(discussionId);

        List<Flag> relatedFlags = flagRepository.findByDiscussionId(discussionId);
        if (!relatedFlags.isEmpty()) {
            flagRepository.deleteAll(relatedFlags);
        }
    }
}
