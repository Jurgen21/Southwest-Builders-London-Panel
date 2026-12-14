package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.sql.Timestamp;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class TaskAttachmentDTO {

    private Long id;
    private Long taskId;
    private String title;
    private String filePath;
    private String filetype;
    private Timestamp uploadedAt;
    private Long businessId;
}
