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
public class CompanySettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "business_name")
    private String businessName;

    @Column(name = "registration_number")
    private String registrationNumber;

    @Column(name = "email")
    private String email;

    @Column(name = "number")
    private String number;

    @Column(name = "logo_path")
    private String logoPath;

    @Column(name = "address")
    private String address;

    @ManyToOne
    @JoinColumn(name = "business_id", unique = true)
    private Business business;
}
