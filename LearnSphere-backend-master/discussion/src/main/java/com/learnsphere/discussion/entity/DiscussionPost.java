package com.learnsphere.discussion.entity;


import lombok.AllArgsConstructor;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;


import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Document(collection = "discussion_posts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class DiscussionPost {

    @Id
    private String id;

    private String userId;
    private String userName; // Add user name field
    private String courseId;
    private String title;
    private String tag;

    private String description;
    private String pdfUrl;
    private String image;
    private String referenceLink;

    private List<Comments> replies;
    private int flagCount;
    private int UpvoteCount;

    private Set<String> upvotedUserIds = new HashSet<>();

    private LocalDateTime createdAt;
}
