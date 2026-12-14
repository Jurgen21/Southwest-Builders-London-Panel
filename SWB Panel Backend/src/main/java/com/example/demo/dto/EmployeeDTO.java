package com.example.demo.dto;

import com.example.demo.models.Employee;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class EmployeeDTO {

    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private Long phone;
    private Employee.role role;
    private Employee.employment_status status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long businessId;
    private String photoPath;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    public EmployeeDTO(Long id, String firstName, String lastName, String email, Long phone,
                       Employee.role role, Employee.employment_status status,
                       LocalDateTime createdAt, LocalDateTime updatedAt, Long businessId, String photoPath) {
        this(id, firstName, lastName, email, phone, role, status, createdAt, updatedAt, businessId, photoPath, null);
    }
}