package com.example.learnsphere.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.sql.Timestamp;

@Entity
@Table(name = "user")
@Getter
@Setter
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "fullName", nullable = false)
    private String fullName;

    @Column(unique = true,nullable = false)
    private String email;

    @Column(nullable =false)
    private String password;

    @Column(name = "is_instructor",nullable = false)
    @JsonIgnore
    private boolean isInstructor ;

    @Column(name = "phone_number")
    private String phoneNumber;

    @Column(name = "address")
    private String address;

    @Column(name = "about", columnDefinition = "TEXT")
    private String about;

    @Column(name = "portfolio_website_url")
    private String portfolioWebsiteUrl;

    @JsonProperty("isInstructor")
    public boolean getIsInstructor() {
        return isInstructor;
    }

    public void setIsInstructor(boolean isInstructor) {
        this.isInstructor = isInstructor;
    }

    @JsonProperty("phoneNumber")
    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getAbout() {
        return about;
    }

    public void setAbout(String about) {
        this.about = about;
    }

    @JsonProperty("portfolioWebsiteUrl")
    public String getPortfolioWebsiteUrl() {
        return portfolioWebsiteUrl;
    }

    public void setPortfolioWebsiteUrl(String portfolioWebsiteUrl) {
        this.portfolioWebsiteUrl = portfolioWebsiteUrl;
    }

    @Column(name = "created_at",updatable = false, insertable = false,
            columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private Timestamp createdAt;

    public User() {
    }

    public User(Long id, String fullName, String email, String password, boolean isInstructor, Timestamp createdAt) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.isInstructor = isInstructor;
        this.createdAt = createdAt;
    }



}

