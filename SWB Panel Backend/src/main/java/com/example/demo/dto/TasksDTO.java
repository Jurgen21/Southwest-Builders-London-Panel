package com.example.demo.dto;

import com.example.demo.models.Tasks;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.Date;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class TasksDTO {

    private Long id;
    private Long projectId;
    private Long clientId;
    private String projectName;
    private Long employeeId;
    private String clientName;
    private LocalDateTime taskDate;
    private String description;
    private Date dueDate;
    private String taskName;
    private Tasks.task_status status;
    private Tasks.task_priority priority;
    private Long businessId;
}
