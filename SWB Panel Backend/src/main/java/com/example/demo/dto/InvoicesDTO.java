package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class InvoicesDTO {

    private Long id;
    private String name;
    private Long clientId;
    private String clientName;
    private Long projectId;
    private String projectName;
    private String status;
    private Double amount;
    private LocalDate dueDate;
    private LocalDate paidDate;
    private String pdfPath;
    private LocalDateTime sentAt;
    private Long businessId;
}
