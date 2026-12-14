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

public class ClientsDTO {

    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private Long phone;
    private String address;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long businessId;
}
