package com.example.demo.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Tasks {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title")
    private String title;

    @Column(name = "description")
    private String description;

    @ManyToOne
    @JoinColumn(name = "project_id")
    private Projects projects;

    @ManyToOne
    @JoinColumn(name = "employee_id")
    private Employee employee;

    @ManyToOne
    @JoinColumn(name = "client_id")
    private Clients client;

    @Column(name = "task_date")
    private LocalDateTime taskDate;

    @Column(name = "due_date")
    private Date dueDate;

    public enum task_status {
        toDo,
        inProgress,
        completed
    }
    @Enumerated(EnumType.STRING)
    @Column(name = "task_status")
    private task_status status;

    public enum task_priority {
        Low ,
        Medium ,
        High
    }
    @Enumerated(EnumType.STRING)
    @Column(name = "task_priority")
    private task_priority priority;

    @Column(name = "estimated_hours")
    private int estimatedHours;

    @Column(name = "actual_hours")
    private int actualHours;

    @OneToMany(mappedBy = "tasks")
    private List<TaskAttachment> taskAttachment;

    @OneToMany(mappedBy = "tasks")
    private List<TaskComment> taskComments;

    @ManyToOne
    @JoinColumn(name = "business_id")
    private Business business;
}
