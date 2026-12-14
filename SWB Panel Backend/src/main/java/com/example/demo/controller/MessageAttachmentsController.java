package com.example.demo.controller;

import com.example.demo.dto.MaterialStockLogDTO;
import com.example.demo.dto.MessageAttachmentsDTO;
import com.example.demo.service.MessageAttachmentsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("api/messageAttachments")
public class MessageAttachmentsController {

    private final MessageAttachmentsService messageAttachmentsService;

    @PostMapping("/createMessageAttachment/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<MessageAttachmentsDTO> createMessageAttachment(@RequestParam("file") MultipartFile file,
                                                                         @RequestParam Long messageId,
                                                                         @RequestParam Long businessId){
        return ResponseEntity.ok(messageAttachmentsService.uploadMessageAttachment(file, messageId, businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    @GetMapping("getMessageAttachments/{businessId}")
    public ResponseEntity<List<MessageAttachmentsDTO>> getAllMessageAttachments(@PathVariable Long businessId) {
        return ResponseEntity.ok(messageAttachmentsService.getAllMessageAttachments(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editMessageAttachment/{messageAttachmentId}/{businessId}")
    public ResponseEntity<MessageAttachmentsDTO> editMessageAttachment(@RequestParam("file") MultipartFile file,
                                                                    @RequestParam Long attachmentId,
                                                                    @RequestParam Long businessId) {
        return ResponseEntity.ok(messageAttachmentsService.updateMessageAttachment(file, attachmentId, businessId));
    }

    @DeleteMapping("/deleteMessageAttachment/{messageAttachmentId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteMessageAttachment(
            @PathVariable Long messageAttachmentId,
            @PathVariable Long businessId) {
        messageAttachmentsService.deleteMessageAttachment(messageAttachmentId, businessId);
        return ResponseEntity.noContent().build();
    }
}
