package com.example.learnsphere.service;



import com.example.learnsphere.entity.ContactMessage;

import java.util.List;

public interface ContactMessageService {
    ContactMessage saveMessage(ContactMessage message);
    List<ContactMessage> getAllMessages();
    ContactMessage getMessageById(Long id);
    void deleteMessage(Long id);
}
