package com.example.demo.models;


import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Date;

@Entity
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class Invoices {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name")
    private String name;

    @ManyToOne
    @JoinColumn(name = "client_id")
    private Clients clients;

    @ManyToOne
    @JoinColumn(name = "project_id")
    private Projects projects;

    @Column(name = "amount")
    private Double amount;

    public enum Status {
        Paid,
        Unpaid
    }
    @Enumerated(EnumType.STRING)
    @Column(name = "paid_status")
    private Status status;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "paid_date")
    private LocalDate paidDate;

    @Column(name = "pdf_path")
    private String pdfPath;

    @Column(name = "sentAt")
    private LocalDateTime sentAt;

    @ManyToOne
    @JoinColumn(name = "business_id")
    private Business business;

    @Transient
    public boolean isOverdue() {
        return status == Status.Unpaid && dueDate != null && dueDate.isBefore(LocalDate.now());
    }
}
