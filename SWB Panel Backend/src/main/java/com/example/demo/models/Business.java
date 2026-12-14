package com.example.demo.models;

import jakarta.annotation.Nullable;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.scheduling.config.Task;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Business {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name")
    private String name;

    @Column(name = "email")
    private String email;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "phone")
    private String phone;

    @Column(name = "country")
    private String country;

    @Column(name = "city")
    private String city;

    public enum BusinessStatus {
        Active,
        Suspended,
        Inactive
    }
    @Enumerated(EnumType.STRING)
    @Column(name = "business_status")
    private BusinessStatus status;

    @OneToMany(mappedBy = "business")
    private List<Attendance> attendance;

    @OneToMany(mappedBy = "business")
    private List<Clients> clients;

    @OneToMany(mappedBy = "business")
    private List<CompanySettings> companySettings;

    @OneToMany(mappedBy = "business")
    private List<Employee> employee;

    @OneToMany(mappedBy = "business")
    private List<Expenses> expenses;

    @OneToMany(mappedBy = "business")
    private List<Invoices> invoice;

    @OneToMany(mappedBy = "business")
    private List<MaterialPurchases> materialPurchases;

    @OneToMany(mappedBy = "business")
    private List<Materials> material;

    @OneToMany(mappedBy = "business")
    private List<MaterialStockLog> materialStockLog;

    @OneToMany(mappedBy = "business")
    private List<Messages> message;

    @OneToMany(mappedBy = "business")
    private List<ProjectMaterials> projectMaterial;

    @OneToMany(mappedBy = "business")
    private List<ProjectNotes> projectNotes;

    @OneToMany(mappedBy = "business")
    private List<Projects> project;

    @OneToMany(mappedBy = "business")
    private List<ProjectTeam> projectTeams;

    @OneToMany(mappedBy = "business")
    private List<TaskComment> taskComment;

    @OneToMany(mappedBy = "business")
    private List<Tasks> task;

    @OneToMany(mappedBy = "business")
    private List<User> users;

    @OneToMany(mappedBy = "business")
    private List<TaskAttachment> taskAttachments;

    @OneToMany(mappedBy = "business")
    private List<MessageAttachments> messageAttachments;

    @OneToMany(mappedBy = "business")
    private List<ProjectFile> projectFiles;
}
