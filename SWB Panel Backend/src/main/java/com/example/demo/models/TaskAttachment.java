package com.example.demo.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.sql.Timestamp;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class TaskAttachment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title")
    private String title;

    @ManyToOne
    @JoinColumn(name = "taskId")
    private Tasks tasks;

    @ManyToOne
    @JoinColumn(name = "business_id")
    private Business business;

    @Column(name = "filePath")
    private String filePath;

    @Column(name = "filetype")
    private String filetype;

    @Column(name = "uploadedAt")
    private Timestamp uploadedAt;
}
