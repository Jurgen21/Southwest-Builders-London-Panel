package com.example.demo.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.Date;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Expenses {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "project_id")
    private Projects projects;

    @Column(name = "title")
    private String title;

    public enum ExpenseCategory {
        Materials,
        EquipmentRental,
        Subcontractors,
        Labor,
        PermitsAndLicenses,
        FuelAndTransport,
        Insurance,
        Utilities,
        LegalFees,
        Miscellaneous
    }
    @Enumerated(EnumType.STRING)
    @Column(name = "category")
    private ExpenseCategory category;

    @Column(name = "amount")
    private Double amount;

    @Column(name = "dueDate")
    private LocalDate dueDate;

    @Column(name = "receipt_path")
    private String receiptPath;

    @ManyToOne
    @JoinColumn(name = "business_id")
    private Business business;
}
