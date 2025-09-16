package com.learnsphere.announcement.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.learnsphere.announcement.dto.CourseDTO;
import com.learnsphere.announcement.feignclient.CourseClient;
import org.springframework.stereotype.Service;

import com.learnsphere.announcement.entity.Announcement;
import com.learnsphere.announcement.exception.AnnouncementNotFoundException;
import com.learnsphere.announcement.repository.AnnouncementRepository;
import com.learnsphere.announcement.service.AnnouncementService;

@Service
public class AnnouncementServiceImpl implements AnnouncementService{
	
	//@Autowired
	//private CourseRepository courseRepository;
	private AnnouncementRepository announcementrepository;
	private CourseClient courseClient;
	//@Autowired
	//private InstructorRepository InstructorRepository;
	
	public AnnouncementServiceImpl(AnnouncementRepository announcementrepository, CourseClient courseClient) {
		this.announcementrepository = announcementrepository;
		this.courseClient = courseClient;
	}

	@Override
	public Announcement createAnnouncement(Announcement announcement) {
		announcement.setRepliedAt(LocalDateTime.now());
		announcementrepository.save(announcement);

		return announcement;
	}

	@Override
	public Announcement updateAnnounceById(Announcement announcement, String announcementId) {
		Optional<Announcement> announcementContainer = announcementrepository.findById(announcementId);
		if (announcementContainer.isPresent()) {
			Announcement _announcement = announcementContainer.get();
			_announcement.setTitle(announcement.getTitle());
			_announcement.setMessage(announcement.getMessage());
			_announcement.setAnnouncementType(announcement.getAnnouncementType());
			_announcement.setAttachmentLink(announcement.getAttachmentLink());
			_announcement.setCourseId(announcement.getCourseId());
			_announcement.setInstructorId(announcement.getInstructorId());
			return announcementrepository.save(_announcement);
		} else {
			throw new AnnouncementNotFoundException("Announcement is not found for the id: " + announcementId);
		}
	}

	@Override
	public void deleteAnnouncementById(String announcementId) {
		Optional<Announcement> announcementContainer = announcementrepository.findById(announcementId);
		if(announcementContainer.isPresent()) {
			announcementrepository.deleteById(announcementId);
		}
		else {
			throw new AnnouncementNotFoundException("Announcement is not found for the id: " + announcementId);
		}
	}
	
	@Override
	public List<Announcement> getAnnouncementByCourseId(String courseId) {
		/*boolean exists = courseRepository.existsById(courseId);
	    if (!exists) {
	        throw new CourseNotFoundException("Course with ID " + courseId + " not found");
	    }*/
	//else {
		List<Announcement> _announcement = announcementrepository.findByCourseId(courseId);
		return _announcement;
		//}
	}

	@Override
	public List<Announcement> getAnnouncementByInstructorId(Long instructorId) {
		return announcementrepository.findByInstructorId(instructorId);
	}

	@Override
	public List<String> getCourseNamesForInstructor(Long instructorId) {
		return courseClient.getCoursesByInstructor(instructorId);
	}
}
