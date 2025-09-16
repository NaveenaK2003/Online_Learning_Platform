package com.learnsphere.discussion.service;


import com.learnsphere.discussion.entity.Comments;
import com.learnsphere.discussion.entity.DiscussionPost;

import java.util.List;

public interface DiscussionPostService {

    DiscussionPost createDiscussion(String userId, String courseId, DiscussionPost post);

    DiscussionPost updateDiscussion(String discussionId, Comments newComment);

    DiscussionPost addDeepNestedReply(String discussionId, String parentReplyId, Comments nestedReply);

    List<DiscussionPost> getAllDiscussions(String courseId);

    DiscussionPost getDiscussionById(String discussionId);

    void deleteDiscussion(String discussionId);

    DiscussionPost upvote(String discussionId, String userId);

}
