package com.example.demo.service;

import com.example.demo.dto.TaskAttachmentDTO;
import com.example.demo.models.Business;
import com.example.demo.models.TaskAttachment;
import com.example.demo.models.Tasks;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.TaskAttachmentRepository;
import com.example.demo.repository.TasksRepository;
import lombok.RequiredArgsConstructor;
import org.apache.tika.Tika;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.sql.Timestamp;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskAttachmentService {

    private final TaskAttachmentRepository taskAttachmentRepository;
    private final TasksRepository tasksRepository;
    private final BusinessRepository businessRepository;

    private final String uploadDir = "taskUploads/";

    private String storeFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please upload a file!");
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

    public TaskAttachmentDTO saveTaskFile(Long taskId, MultipartFile file, String title, Long businessId) {
        Tasks task = tasksRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("No task found!"));

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));

        TaskAttachment attachment = new TaskAttachment();
        attachment.setTasks(task);
        attachment.setBusiness(business);
        attachment.setTitle(title);
        attachment.setFilePath(storeFile(file));
        attachment.setFiletype(file.getContentType());
        attachment.setUploadedAt(new Timestamp(System.currentTimeMillis()));

        TaskAttachment saved = taskAttachmentRepository.save(attachment);

        return new TaskAttachmentDTO(
                saved.getId(),
                task.getId(),
                saved.getTitle(),
                saved.getFilePath(),
                saved.getFiletype(),
                saved.getUploadedAt(),
                business.getId()
        );
    }

    public TaskAttachmentDTO updateTaskFile(Long id, MultipartFile file, String title, Long taskId, Long businessId) {
        TaskAttachment existing = taskAttachmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task attachment not found!"));

        if (!existing.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        Tasks task = tasksRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("No task found!"));

        String filePath = existing.getFilePath();

        if (file != null && !file.isEmpty()) {
            try {
                Files.deleteIfExists(Paths.get(existing.getFilePath()));
            } catch (IOException e) {
                throw new RuntimeException("Failed to delete old task attachment");
            }
            filePath = storeFile(file);
            existing.setFiletype(file.getContentType());
        }

        existing.setTasks(task);
        existing.setTitle(title);
        existing.setFilePath(filePath);

        TaskAttachment updated = taskAttachmentRepository.save(existing);

        return new TaskAttachmentDTO(
                updated.getId(),
                updated.getTasks().getId(),
                updated.getTitle(),
                updated.getFilePath(),
                updated.getFiletype(),
                updated.getUploadedAt(),
                updated.getBusiness().getId()
        );
    }

    public List<TaskAttachmentDTO> getAllTaskAttachments(Long businessId) {
        return taskAttachmentRepository.findByBusinessId(businessId)
                .stream()
                .map(file -> new TaskAttachmentDTO(
                        file.getId(),
                        file.getTasks().getId(),
                        file.getTitle(),
                        file.getFilePath(),
                        file.getFiletype(),
                        file.getUploadedAt(),
                        file.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteTaskAttachment(Long attachmentId, Long businessId) {
        TaskAttachment existingAttachment = taskAttachmentRepository
                .findById(attachmentId)
                .orElseThrow(() -> new RuntimeException("No task attachment found!"));

        if (!existingAttachment.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        try {
            Files.deleteIfExists(Paths.get(existingAttachment.getFilePath()));
        } catch (IOException e) {
            throw new RuntimeException("Failed to delete task attachment from disk");
        }

        taskAttachmentRepository.delete(existingAttachment);
    }
}