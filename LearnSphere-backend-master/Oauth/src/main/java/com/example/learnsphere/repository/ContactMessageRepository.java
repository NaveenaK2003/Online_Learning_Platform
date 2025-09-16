package com.example.learnsphere.repository;
// src/main/java/com/example/demo/repository/ContactMessageRepository.java




import com.example.learnsphere.entity.ContactMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
}

