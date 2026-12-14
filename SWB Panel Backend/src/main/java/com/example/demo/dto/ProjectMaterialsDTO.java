package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectMaterialsDTO {

    private Long id;
    private Long projectsId;
    private Long materialsId;
    private int quantity;
    private Long businessId;
}
