package com.example.demo.service;

import com.example.demo.dto.MessageAttachmentsDTO;
import com.example.demo.models.Business;
import com.example.demo.models.MessageAttachments;
import com.example.demo.models.Messages;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.MessageAttachmentsRepository;
import com.example.demo.repository.MessagesRepository;
import lombok.RequiredArgsConstructor;
import org.apache.tika.Tika;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessageAttachmentsService {

    private final MessagesRepository messagesRepository;
    private final MessageAttachmentsRepository messageAttachmentsRepository;
    private final BusinessRepository businessRepository;

    private final String uploadDir = "messageAttachment/";

    private String storeFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please upload a file");
        }

        List<String> allowedTypes = List.of(
                "image/png", "image/jpeg", "image/gif", "image/bmp", "image/webp", "image/svg+xml",
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "application/vnd.ms-excel",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "application/vnd.ms-powerpoint",
                "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                "text/plain",
                "text/csv",
                "audio/mpeg", "audio/wav", "audio/ogg",
                "video/mp4", "video/quicktime", "video/x-msvideo", "video/x-ms-wmv",
                "application/zip", "application/x-rar-compressed", "application/x-7z-compressed",
                "application/gzip", "application/x-tar"
        );

        try {
            Tika tika = new Tika();
            String detectedType = tika.detect(file.getBytes());

            if (!allowedTypes.contains(detectedType)) {
                throw new RuntimeException("Invalid file type");
            }

            String originalName = Paths.get(file.getOriginalFilename())
                    .getFileName()
                    .toString();

            String fileName = UUID.randomUUID() + "_" + originalName;
            Path path = Paths.get(uploadDir + fileName);
            Files.createDirectories(path.getParent());
            Files.write(path, file.getBytes());

            return path.toString();

        } catch (IOException e) {
            throw new RuntimeException("Failed to store file");
        }
    }

    public MessageAttachmentsDTO uploadMessageAttachment(MultipartFile file, Long messageId, Long businessId) {
        Messages message = messagesRepository
                .findById(messageId)
                .orElseThrow(() -> new RuntimeException("No message found!"));

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));

        MessageAttachments attachment = new MessageAttachments();
        attachment.setMessages(message);
        attachment.setBusiness(business);
        attachment.setFilepath(storeFile(file));

        MessageAttachments saved = messageAttachmentsRepository.save(attachment);

        return new MessageAttachmentsDTO(
                saved.getId(),
                saved.getMessages().getId(),
                saved.getFilepath(),
                saved.getBusiness().getId()
        );
    }

    public MessageAttachmentsDTO updateMessageAttachment(MultipartFile file, Long attachmentId, Long businessId) {
        MessageAttachments existing = messageAttachmentsRepository
                .findById(attachmentId)
                .orElseThrow(() -> new RuntimeException("Attachment not found!"));

        if (!existing.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        String filePath = existing.getFilepath();

        if (file != null && !file.isEmpty()) {
            try {
                Files.deleteIfExists(Paths.get(existing.getFilepath()));
            } catch (IOException e) {
                throw new RuntimeException("Failed to delete old attachment");
            }
            filePath = storeFile(file);
        }

        existing.setFilepath(filePath);

        MessageAttachments updated = messageAttachmentsRepository.save(existing);

        return new MessageAttachmentsDTO(
                updated.getId(),
                updated.getMessages().getId(),
                updated.getFilepath(),
                updated.getBusiness().getId()
        );
    }

    public List<MessageAttachmentsDTO> getAllMessageAttachments(Long businessId) {
        return messageAttachmentsRepository.findByBusinessId(businessId)
                .stream()
                .map(att -> new MessageAttachmentsDTO(
                        att.getId(),
                        att.getMessages().getId(),
                        att.getFilepath(),
                        att.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteMessageAttachment(Long messageAttachmentId, Long businessId) {
        MessageAttachments existingMessageAttachments = messageAttachmentsRepository
                .findById(messageAttachmentId)
                .orElseThrow(() -> new RuntimeException("No attachment found!"));

        if (!existingMessageAttachments.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        try {
            Files.deleteIfExists(Paths.get(existingMessageAttachments.getFilepath()));
        } catch (IOException e) {
            throw new RuntimeException("Failed to delete attachment from disk");
        }

        messageAttachmentsRepository.delete(existingMessageAttachments);
    }
}