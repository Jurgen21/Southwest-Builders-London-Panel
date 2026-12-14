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
public class Materials {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name")
    private String name;

    @Column(name = "supplier")
    private String supplier;

    @Column(name = "unit_cost")
    private Double unitCost;

    @Column(name = "quantity")
    private Double quantity;

    @OneToMany(mappedBy = "materials")
    private List<ProjectMaterials> projectMaterialsList;

    @OneToMany(mappedBy = "materials")
    private List<MaterialPurchases> materialPurchases;

    @OneToMany(mappedBy = "materials")
    private List<MaterialStockLog> materialStockLogs;

    @ManyToOne
    @JoinColumn(name = "business_id")
    private Business business;
}
