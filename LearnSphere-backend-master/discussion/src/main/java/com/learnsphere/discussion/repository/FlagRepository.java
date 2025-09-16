package com.learnsphere.discussion.repository;

import com.learnsphere.discussion.entity.Flag;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface FlagRepository extends MongoRepository<Flag, String> {

    long countByDiscussionId(String discussionId);
    Optional<Flag> findByUserIdAndDiscussionId(String userId, String discussionId);
    List<Flag> findByDiscussionId(String discussionId);
}
