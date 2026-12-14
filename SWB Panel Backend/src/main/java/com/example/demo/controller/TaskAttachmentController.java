package com.example.demo.controller;

import com.example.demo.dto.ProjectTeamDTO;
import com.example.demo.dto.TaskAttachmentDTO;
import com.example.demo.service.TaskAttachmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/taskAttachment")
public class TaskAttachmentController {

    private final TaskAttachmentService taskAttachmentService;

    @PostMapping("/createTaskAttachment/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<TaskAttachmentDTO> createTaskAttachment(
            @RequestParam("file") MultipartFile file,
            @RequestParam("taskId") Long taskId,
            @RequestParam("title") String title,
            @RequestParam("businessId") Long businessId)
    {
        return ResponseEntity.ok(taskAttachmentService.saveTaskFile(taskId, file, title, businessId));
    }

    @GetMapping("/allTaskAttachment")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<TaskAttachmentDTO>> getAllTaskAttachments(@PathVariable Long businessId) {
        return ResponseEntity.ok(taskAttachmentService.getAllTaskAttachments(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editTaskAttachment/{taskAttachmentId}/{businessId}")
    public ResponseEntity<TaskAttachmentDTO> taskAttachmentId(@PathVariable Long id,
                                                              @RequestParam("file") MultipartFile file,
                                                              @RequestParam("taskId") Long taskId,
                                                              @RequestParam("title") String title,
                                                              @RequestParam("businessId") Long businessId) {
        return ResponseEntity.ok(taskAttachmentService.updateTaskFile(id, file, title, taskId, businessId));
    }

    @DeleteMapping("/deleteTaskAttachment/{attachmentId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteTaskAttachment(
            @PathVariable Long attachmentId,
            @PathVariable Long businessId) {
        taskAttachmentService.deleteTaskAttachment(attachmentId, businessId);
        return ResponseEntity.noContent().build();
    }
}
