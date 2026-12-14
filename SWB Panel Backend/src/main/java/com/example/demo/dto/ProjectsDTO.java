package com.example.demo.dto;

import com.example.demo.models.Projects;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor


public class ProjectsDTO {

    private Long id;
    private Long clientId;
    private String clientName;
    private String name;
    private String budget;
    private String timelineStart;
    private String timelineEnd;
    private Projects.ProjectStatus status;
    private Double progress;
    private Long businessId;
    private Long employeeId;
}
