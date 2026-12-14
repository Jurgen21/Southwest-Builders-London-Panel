package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class MaterialsDTO {

    private Long id;
    private String name;
    private String supplier;
    private Double unitCost;
    private Double quantity;
    private Long businessId;
}
