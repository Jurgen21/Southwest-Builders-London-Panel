package com.example.demo.controller;

import com.example.demo.dto.MessagesDTO;
import com.example.demo.service.MessagesService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class ChatController {

    private final MessagesService messagesService;
    private final SimpMessagingTemplate template;

    @MessageMapping("/chat.send")
    public void send(MessagesDTO dto, Principal principal) {
        MessagesDTO saved = messagesService.createMessage(dto, principal);

        template.convertAndSendToUser(String.valueOf(saved.getReceiverId()), "/queue/messages", saved);
        template.convertAndSendToUser(String.valueOf(saved.getSenderId()), "/queue/messages", saved);
    }
}