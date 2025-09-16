package com.learnsphere.course.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Instructor {
    private Long id;
    private String name;
    private String summary;
    private String avatar;
    private String about;
    private String highlights;

}
