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
public class MessagesDTO {

    private Long id;
    private Long senderId;
    private Long receiverId;
    private Long projectId;
    private String text;
    private LocalDateTime sentAt;
    private LocalDateTime updatedAt;
    private Long businessId;
}
