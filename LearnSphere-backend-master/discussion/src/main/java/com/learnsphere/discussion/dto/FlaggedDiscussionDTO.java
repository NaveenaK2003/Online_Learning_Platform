package com.learnsphere.discussion.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class FlaggedDiscussionDTO {
    private String courseName;
    private String userId;
    private String content;
    private int flagCount;
}