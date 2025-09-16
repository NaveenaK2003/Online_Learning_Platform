package com.learnsphere.discussion.repository;

import com.learnsphere.discussion.entity.DiscussionPost;
import org.springframework.data.mongodb.repository.MongoRepository;


import java.util.List;

public interface DiscussionPostRepository extends MongoRepository<DiscussionPost, String> {

    List<DiscussionPost> findByCourseId(String courseId);
}