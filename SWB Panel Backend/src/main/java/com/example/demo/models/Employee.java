package com.example.demo.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "firstName")
    private String firstName;

    @Column(name = "lastName")
    private String lastName;

    @Column(name = "email")
    private String email;

    @Column(name = "phone")
    private Long phone;

    public enum role {
        Builder,
        Architect,
        Engineer,
        Plumber,
        Electrician
    }
    @Enumerated(EnumType.STRING)
    @Column(name = "role")
    private role role;

    public enum employment_status {
        Active,
        Suspended,
        Holiday
    }
    @Enumerated(EnumType.STRING)
    @Column(name = "employment_status")
    private employment_status status;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "employee")
    private List<Attendance> attendances;

    @OneToMany(mappedBy = "employee")
    private List<ProjectNotes> projectNotes;

    @OneToMany(mappedBy = "employee")
    private List<Tasks> tasks;

    @OneToMany(mappedBy = "employee")
    private List<TaskComment> taskComments;

    @OneToOne(mappedBy = "employee")
    private User user;

    @ManyToOne
    @JoinColumn(name = "business_id")
    private Business business;

    @Column(name = "photo_path")
    private String photoPath;
}
