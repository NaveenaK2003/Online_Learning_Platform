package com.learnsphere.announcement.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "announcement")
public class Announcement {
	
	@Id
	private String announcementId;
	private Long instructorId;
	private String courseId;
	private String title;
	private String message;
	private String announcementType;
	private String attachmentLink;
	private LocalDateTime repliedAt;
}
