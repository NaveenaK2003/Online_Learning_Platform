package com.example.learnsphere;

import com.example.learnsphere.entity.User;
import com.example.learnsphere.repository.UserRepository;
import com.example.learnsphere.service.ForgotPasswordService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@SpringBootTest
@ActiveProfiles("test")
public class ForgotPasswordIntegrationTest {

    @Autowired
    private ForgotPasswordService forgotPasswordService;

    @MockBean
    private JavaMailSender mailSender;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    public void testForgotPasswordFlow() {
        // Create a test user
        User user = new User();
        user.setEmail("test@example.com");
        user.setFullName("Test User");
        user.setPassword(passwordEncoder.encode("password123"));
        user.setInstructor(false);
        userRepository.save(user);

        // Test forgot password request
        ResponseEntity<String> response = forgotPasswordService.sendResetLink("test@example.com");
        assertEquals(200, response.getStatusCodeValue());
        assertEquals("Password reset link sent successfully", response.getBody());

        // Verify email was sent
        verify(mailSender, times(1)).send(any(org.springframework.mail.SimpleMailMessage.class));

        // Clean up
        userRepository.delete(user);
    }

    @Test
    public void testForgotPasswordWithNonExistentEmail() {
        ResponseEntity<String> response = forgotPasswordService.sendResetLink("nonexistent@example.com");
        assertEquals(400, response.getStatusCodeValue());
        assertEquals("Email not found", response.getBody());
    }
} 