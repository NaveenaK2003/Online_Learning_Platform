package com.example.learnsphere.util;

import org.springframework.stereotype.Service;

@Service
public class EmailService {

    // Implement email sending logic here (using JavaMailSender or other)
    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        // Stub: Your actual email logic
        // Example: send email with resetToken link to toEmail
    }
}

