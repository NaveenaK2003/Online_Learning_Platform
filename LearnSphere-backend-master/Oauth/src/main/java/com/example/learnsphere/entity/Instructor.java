package com.example.learnsphere.entity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.sql.Timestamp;
import java.util.Date;

@Entity
@Table(name = "instructor")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Instructor {
    @Id
//    @GeneratedValue (strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private Date dob;

    @Column(name = "contact_number")
    private String contactNumber;

    @Column(name = "highest_qualification")
    private String highestQualification;

    @Column(name = "area_of_interest")
    private String areaOfInterest;

    @Column(name = "years_of_experience")
    private Integer yearsOfExperience;

    private String linkedin;
    private String github;
    private String portfolio;
    private String twitter;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(name = "bank_holder_name")
    private String bankHolderName;

    @Column(name = "account_number")
    private String accountNumber;

    @Column(name = "ifsc_code")
    private String ifscCode;

    @Column(name = "pan_number")
    private String panNumber;

    @Column(name = "aadhar_number")
    private String aadharNumber;

    @Lob
    private String skills;

    @Lob
    private String about;

    @Lob
    private String description;

    @Lob
    private String certificates; // JSON string or text

    @Column(name = "created_at", updatable = false, insertable = false,
            columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private Timestamp createdAt;
}
