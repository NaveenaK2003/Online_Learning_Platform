package com.learnsphere.announcement.controller;

import java.util.List;

import com.learnsphere.announcement.dto.CourseDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.learnsphere.announcement.entity.Announcement;
import com.learnsphere.announcement.service.AnnouncementService;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/learnsphere/announcement")
public class AnnouncementController {
	
	@Autowired
	private AnnouncementService announcementService;
	
	@PostMapping("/createAnnouncement")
	public ResponseEntity<Announcement> createAnnouncement(@RequestBody Announcement announcement){
		Announcement _announcement = announcementService.createAnnouncement(announcement);
		return new ResponseEntity<>(_announcement, HttpStatus.CREATED);
	}

	@PutMapping("/edit/{announcementId}")
	public ResponseEntity<Announcement> updateAnnouncement(@RequestBody Announcement announcement, @PathVariable String announcementId) {
		Announcement _announcement = announcementService.updateAnnounceById(announcement, announcementId);
		return new ResponseEntity<>(_announcement, HttpStatus.OK);
	}
	
	@DeleteMapping("/delete/{announcementId}")
	public ResponseEntity<Announcement> deleteAnnouncement(@PathVariable String announcementId){
		announcementService.deleteAnnouncementById(announcementId);
		return ResponseEntity.noContent().build();
	}
	
	@GetMapping("/instructor/{instructorId}")
	public ResponseEntity<List<Announcement>> getByInstructor(@PathVariable Long instructorId) {
		List<Announcement> _announcements = announcementService.getAnnouncementByInstructorId(instructorId);
		return new ResponseEntity<>(_announcements, HttpStatus.OK);
	}

	@GetMapping("/course/{courseId}")
	public ResponseEntity<List<Announcement>> getByCourse(@PathVariable String courseId){
		List<Announcement> _announcement = announcementService.getAnnouncementByCourseId(courseId);
		return new ResponseEntity<>(_announcement, HttpStatus.OK);
	}

	@GetMapping("/instructor/{instructorId}/course-names")
	public ResponseEntity<List<String>> getCourseNames(@PathVariable Long instructorId) {
		List<String> courseNames = announcementService.getCourseNamesForInstructor(instructorId);
		return new ResponseEntity<>(courseNames, HttpStatus.OK);
	}
}
