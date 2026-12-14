package com.example.demo.controller;

import com.example.demo.dto.MessageAttachmentsDTO;
import com.example.demo.dto.MessagesDTO;
import com.example.demo.service.MessagesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("api/messages")
public class MessagesController {

    private final MessagesService messagesService;

    @GetMapping("/getMessages/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<MessagesDTO>> getAllMessages(@PathVariable Long businessId) {
        return ResponseEntity.ok(messagesService.getAllMessages(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editMessage/{messageId}/{businessId}")
    public ResponseEntity<MessagesDTO> editMessage(@RequestBody MessagesDTO messagesDTO,
                                                   @PathVariable Long messageId,
                                                   @PathVariable Long businessId) {
        messagesDTO.setId(messageId);
        return ResponseEntity.ok(messagesService.updateMessage(messagesDTO, businessId));
    }

    @DeleteMapping("/deleteMessage/{messageId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteMessage(
            @PathVariable Long messageId,
            @PathVariable Long businessId) {
        messagesService.deleteMessage(messageId, businessId);
        return ResponseEntity.noContent().build();
    }
}
