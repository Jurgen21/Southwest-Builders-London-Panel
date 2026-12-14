package com.example.demo.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Projects {

    public enum ProjectStatus {
        Active,
        Pending,
        Completed
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name")
    private String name;

    @Column(name = "budget")
    private String budget;

    @Column(name = "timeline_start")
    private String timelineStart;

    @Column(name = "timeline_end")
    private String timelineEnd;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private ProjectStatus status;

    @Column(name = "progress")
    private Double progress;

    @OneToMany(mappedBy = "project")
    private List<ProjectFile> projectFiles;

    @OneToMany(mappedBy = "projects")
    private List<ProjectTeam> projectTeams;

    @OneToMany(mappedBy = "projects")
    private List<ProjectNotes> projectNotes;

    @OneToMany(mappedBy = "projects")
    private List<Tasks> tasks;

    @OneToMany(mappedBy = "projects")
    private List<ProjectMaterials> projectMaterials;

    @OneToMany(mappedBy = "projects")
    private List<MaterialStockLog> materialStockLogs;

    @OneToMany(mappedBy = "projects")
    private List<Invoices> invoices;

    @OneToMany(mappedBy = "projects")
    private List<Expenses> expenses;

    @OneToMany(mappedBy = "projects")
    private List<Messages> messages;

    @ManyToOne
    @JoinColumn(name = "client_id")
    private Clients client;

    @ManyToOne
    @JoinColumn(name = "employee_id")
    private Employee employee;

    @ManyToOne
    @JoinColumn(name = "business_id")
    private Business business;
}