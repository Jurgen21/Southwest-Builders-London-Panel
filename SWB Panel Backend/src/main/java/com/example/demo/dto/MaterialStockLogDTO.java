package com.example.demo.dto;


import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor

public class MaterialStockLogDTO {

    private Long id;
    private Long materialsId;
    private Long projectId;
    private int quantityChange;
    private String type;
    private LocalDateTime date;
    private Long businessId;
}
