package com.example.learnsphere.controller;


import com.example.learnsphere.entity.ContactMessage;
import com.example.learnsphere.service.ContactMessageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contact")
@CrossOrigin(origins = "*")
public class ContactMessageController {

    private final ContactMessageService
            messageService;

    public ContactMessageController(ContactMessageService messageService) {
        this.messageService = messageService;
    }

    // POST /api/contact -> submit contact form
    @PostMapping
    public ResponseEntity<ContactMessage> submitContactForm(@RequestBody ContactMessage contactMessage) {
        ContactMessage saved = messageService.saveMessage(contactMessage);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // GET /api/contact -> list all messages (admin)
    @GetMapping("/all")
    public ResponseEntity<List<ContactMessage>> getAllMessages() {
        return ResponseEntity.ok(messageService.getAllMessages());
    }

    // GET /api/contact/{id} -> get single message
    @GetMapping("/{id}")
    public ResponseEntity<ContactMessage> getMessage(@PathVariable Long id) {
        ContactMessage msg = messageService.getMessageById(id);
        if (msg == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(msg);
    }

    // DELETE /api/contact/{id} -> delete message (admin)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMessage(@PathVariable Long id) {
        messageService.deleteMessage(id);
        return ResponseEntity.noContent().build();
    }
}
