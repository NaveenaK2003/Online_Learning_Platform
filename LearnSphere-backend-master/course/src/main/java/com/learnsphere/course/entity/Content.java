package com.learnsphere.course.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Content {
    @Id
    private String id = new ObjectId().toHexString();
    private String title;
    private String type;
    private String url;
    private String description;

    private String duration;

//    @JsonProperty("assignment_config")
//    private AssignmentConfig assignmen021t40onfig;
    @JsonProperty("quiz_config")
    private QuizConfig quizConfig;

    @JsonProperty("coding_config")
    private CodingConfig codingConfig;
}