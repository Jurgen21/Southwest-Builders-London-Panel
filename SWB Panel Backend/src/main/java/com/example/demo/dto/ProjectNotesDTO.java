package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectNotesDTO {

    private Long id;
    private Long projectsId;
    private Long employeeId;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long businessId;
}
