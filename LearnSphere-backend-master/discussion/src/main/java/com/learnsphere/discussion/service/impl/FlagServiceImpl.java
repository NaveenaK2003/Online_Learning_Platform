package com.learnsphere.discussion.service.impl;


import com.learnsphere.discussion.dto.FlaggedDiscussionDTO;
import com.learnsphere.discussion.entity.DiscussionPost;
import com.learnsphere.discussion.entity.Flag;
import com.learnsphere.discussion.exception.ResourceNotFoundException;
import com.learnsphere.discussion.repository.DiscussionPostRepository;
import com.learnsphere.discussion.repository.FlagRepository;
import com.learnsphere.discussion.service.FlagService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class FlagServiceImpl implements FlagService {

    @Autowired
    private FlagRepository flagRepository;

    @Autowired
    private DiscussionPostRepository discussionPostRepository;

    @Override
    public Flag createFlag(String userId, String courseId, String discussionId, Flag flag) {
        Optional<Flag> existing = flagRepository.findByUserIdAndDiscussionId(userId, discussionId);
        if (existing.isPresent()) {
            throw new IllegalArgumentException("User has already flagged this discussion.");
        }

        flag.setUserId(userId);
        flag.setDiscussionId(discussionId);
        flag.setFlaggedAt(LocalDateTime.now());
        flagRepository.save(flag);

        DiscussionPost post = discussionPostRepository.findById(discussionId)
                .orElseThrow(() -> new ResourceNotFoundException("Discussion not found"));

        post.setFlagCount(post.getFlagCount() + 1);
        discussionPostRepository.save(post);

        return flag;
    }

    @Override
    public List<Flag> getAllFlags() {
        return flagRepository.findAll();
    }

    @Override
    public List<Flag> getFlagsByDiscussionId(String discussionId) {
        return flagRepository.findByDiscussionId(discussionId);
    }
    public List<FlaggedDiscussionDTO> getFlaggedDiscussionsForAdmin() {
        List<DiscussionPost> allDiscussions = discussionPostRepository.findAll();
        List<FlaggedDiscussionDTO> flaggedList = new ArrayList<>();

        for (DiscussionPost post : allDiscussions) {
            if (post.getFlagCount() > 0) {
                FlaggedDiscussionDTO dto = new FlaggedDiscussionDTO();
                dto.setUserId(post.getUserId());
                dto.setContent(post.getTitle());

                dto.setFlagCount(post.getFlagCount());
                flaggedList.add(dto);
            }
        }

        return flaggedList;
    }

}

