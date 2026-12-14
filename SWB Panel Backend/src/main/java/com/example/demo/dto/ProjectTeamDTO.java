package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor

public class ProjectTeamDTO {

    private Long id;
    private Long projectId;
    private Long employeeId;
    private Long businessId;
}
