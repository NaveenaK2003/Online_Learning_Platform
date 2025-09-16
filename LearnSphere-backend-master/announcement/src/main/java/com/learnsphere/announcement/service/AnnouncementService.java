package com.learnsphere.announcement.service;

import java.util.List;

import com.learnsphere.announcement.entity.Announcement;

public interface AnnouncementService  {
	
	Announcement createAnnouncement(Announcement announcement);
	
	Announcement updateAnnounceById(Announcement announcement, String announcementId);
	
	void deleteAnnouncementById(String announcementId);
	
	List<Announcement> getAnnouncementByCourseId(String courseId);
	
	List<Announcement> getAnnouncementByInstructorId(Long instructorId);

	List<String> getCourseNamesForInstructor(Long instructorId);

}
