package com.example.demo.dto;

import jakarta.persistence.Column;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.sql.Timestamp;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectFileDTO {

    private Long id;
    private Long projectsId;
    private String filepath;
    private String filetype;
    private Timestamp uploadedAt;
    private Long businessId;
}
