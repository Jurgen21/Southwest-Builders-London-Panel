package com.example.demo.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectMaterials {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "project_id")
    private Projects projects;

    @ManyToOne
    @JoinColumn(name = "materials_id")
    private Materials materials;

    @Column(name = "quantity")
    private int quantity;

    @ManyToOne
    @JoinColumn(name = "business_id")
    private Business business;
}
