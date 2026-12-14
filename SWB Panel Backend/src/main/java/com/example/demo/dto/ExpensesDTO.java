package com.example.demo.dto;

import com.example.demo.models.Expenses;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.util.Date;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ExpensesDTO {

    private Long id;
    private Long projectId;
    private String projectName;
    private String title;
    private Expenses.ExpenseCategory category;
    private Double amount;

    private LocalDate dueDate;

    private String receiptPath;
    private Long businessId;
}
