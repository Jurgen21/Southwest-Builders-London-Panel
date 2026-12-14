package com.example.demo.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class MaterialPurchases {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "materials_id")
    private Materials materials;

    @ManyToOne
    @JoinColumn(name = "project_id")
    private Projects project;

    @Column(name = "quantity")
    private int quantity;

    @Column(name = "purchase_date")
    private LocalDate date;

    @Column(name = "unit_price")
    private Double unitPrice;

    @ManyToOne
    @JoinColumn(name = "expense_id")
    private Expenses expense;

    @ManyToOne
    @JoinColumn(name = "business_id")
    private Business business;
}