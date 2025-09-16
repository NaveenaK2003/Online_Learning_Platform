package com.learnsphere.announcement.repository;


import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.learnsphere.announcement.entity.Announcement;

@Repository
public interface AnnouncementRepository extends MongoRepository<Announcement, String>{
	
	List<Announcement> findByInstructorId(Long instructorId);
	List<Announcement> findByCourseId(String courseId);
}

