package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class MaterialPurchaseDTO {

    private Long id;
    private Long materialId;
    private Long projectId;
    private int quantity;
    private Double unitPrice;
    private LocalDate date;
    private Long businessId;
    private Long expenseId;
}
