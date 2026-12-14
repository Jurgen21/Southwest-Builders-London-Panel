package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class MessageAttachmentsDTO {

    private Long id;
    private Long messageId;
    private String filepath;
    private Long businessId;
}
