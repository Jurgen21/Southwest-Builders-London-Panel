package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor

public class CompanySettingsDTO {

    private Long id;
    private String businessName;
    private String registrationNumber;
    private String email;
    private String number;
    private String logoPath;
    private String address;
    private Long businessId;
}

