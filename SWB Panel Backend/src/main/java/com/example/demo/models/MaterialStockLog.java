package com.example.demo.models;

import jakarta.annotation.Nullable;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class MaterialStockLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "materials_id")
    private Materials materials;

    @ManyToOne
    @Nullable
    @JoinColumn(name = "project_id")
    private Projects projects;

    @Column(name = "quantity_change")
    private int quantityChange;

    @Column(name = "type")
    private String type;

    @Column(name = "date")
    private LocalDateTime date;

    @ManyToOne
    @JoinColumn(name = "business_id")
    private Business business;
}
