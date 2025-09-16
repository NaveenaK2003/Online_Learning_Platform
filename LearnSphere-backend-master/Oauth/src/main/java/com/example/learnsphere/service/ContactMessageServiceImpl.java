package com.example.learnsphere.service;

import com.example.learnsphere.entity.ContactMessage;
import com.example.learnsphere.repository.ContactMessageRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;


@Service
public class ContactMessageServiceImpl implements ContactMessageService {

    private final ContactMessageRepository messageRepository;
    private final EmailService emailService;
    private final String adminEmail;
    private final Logger log = LoggerFactory.getLogger(ContactMessageServiceImpl.class);

    public ContactMessageServiceImpl(ContactMessageRepository messageRepository,
                                     EmailService emailService,
                                     @Value("${app.mail.admin:${spring.mail.username}}") String adminEmail) {
        this.messageRepository = messageRepository;
        this.emailService = emailService;
        this.adminEmail = adminEmail;
    }

    @Override
    public ContactMessage saveMessage(ContactMessage contactMessage) {
        // Debug logging before save
        System.out.println("=== BEFORE SAVE ===");
        System.out.println("firstName: " + contactMessage.getFirstName());
        System.out.println("lastName: " + contactMessage.getLastName());
        System.out.println("email: " + contactMessage.getEmail());
        System.out.println("subject: " + contactMessage.getSubject());
        System.out.println("message: " + contactMessage.getMessage());
        
        if (contactMessage.getCreatedAt() == null) {
            contactMessage.setCreatedAt(LocalDateTime.now());
        }

        ContactMessage saved = messageRepository.save(contactMessage);
        
        // Debug logging after save
        System.out.println("=== AFTER SAVE ===");
        System.out.println("saved.firstName: " + saved.getFirstName());
        System.out.println("saved.lastName: " + saved.getLastName());
        System.out.println("saved.email: " + saved.getEmail());
        System.out.println("saved.subject: " + saved.getSubject());
        System.out.println("saved.message: " + saved.getMessage());

        // ✅ Use a real email address for testing
        String userEmail = (saved.getEmail() != null && !saved.getEmail().isBlank())
                ? saved.getEmail()
                : "naveenakannappan@gmail.com"; // fallback if user email is missing

        // Send confirmation to user
        String userSubject = "Thanks for contacting LearnSphere";
        String userBody = "Hello " + (saved.getFirstName() == null ? "" : saved.getFirstName()) + ",\n\n"
                + "Thanks for contacting LearnSphere. We received your message:\n\n"
                + saved.getMessage() + "\n\nRegards,\nLearnSphere Team";

        try {
            emailService.sendSimpleMessage(userEmail, userSubject, userBody);
        } catch (Exception e) {
            log.error("Failed to send confirmation email to user: {}", userEmail, e);
        }

        // Send notification to admin
        String adminSubject = "New Contact Form Submission";
        String adminBody = "New message from: " + saved.getFirstName() + " " + saved.getLastName() + "\n"
                + "Email: " + saved.getEmail() + "\n"
                + "Subject: " + saved.getSubject() + "\n\n"
                + saved.getMessage();

        try {
            emailService.sendSimpleMessage(adminEmail, adminSubject, adminBody);
        } catch (Exception e) {
            log.error("Failed to send admin notification email to: {}", adminEmail, e);
        }

        return saved;
    }

    @Override
    public List<ContactMessage> getAllMessages() {
        return messageRepository.findAll();
    }

    @Override
    public ContactMessage getMessageById(Long id) {
        return messageRepository.findById(id).orElse(null);
    }

    @Override
    public void deleteMessage(Long id) {
        messageRepository.deleteById(id);
    }
}
