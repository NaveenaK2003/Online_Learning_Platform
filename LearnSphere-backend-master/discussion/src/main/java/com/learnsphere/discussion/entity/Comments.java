package com.learnsphere.discussion.entity;


import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;
import java.util.List;



@Getter
@Setter
public class Comments {

    private String replyId;
    private String userId;
    private String content;
    private LocalDateTime repliedAt;

    private List<Comments> nestedReplies;
}

