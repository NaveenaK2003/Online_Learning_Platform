package com.learnsphere.course.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Field;

import java.util.List;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CourseSession {
    @Id
    private String id = new ObjectId().toHexString();
    private String session;
    @JsonProperty("module_description")
    private String moduleDescription;
    private List<Content> content;
}
