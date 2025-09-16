package com.learnsphere.discussion.service;

import com.learnsphere.discussion.dto.FlaggedDiscussionDTO;
import com.learnsphere.discussion.entity.DiscussionPost;
import com.learnsphere.discussion.entity.Flag;

import java.util.List;

public interface FlagService {

    Flag createFlag(String userId, String courseId, String discussionId, Flag flag);
    List<Flag> getAllFlags();
    List<Flag> getFlagsByDiscussionId(String discussionId);
    List<FlaggedDiscussionDTO> getFlaggedDiscussionsForAdmin();
}
