package com.learnsphere.course.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AboutCourse {
    private List<String> skills;
    @JsonProperty("complete_description")
    private String completeDescription;
}

