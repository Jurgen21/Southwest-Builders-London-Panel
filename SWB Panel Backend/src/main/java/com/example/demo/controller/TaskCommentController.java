package com.example.demo.controller;

import com.example.demo.dto.ProjectsDTO;
import com.example.demo.dto.TaskCommentDTO;
import com.example.demo.service.TaskCommentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/taskComment")
public class TaskCommentController {

    private final TaskCommentService taskCommentService;

    @PostMapping("/createTaskComment/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<TaskCommentDTO> createTaskComment(@RequestBody TaskCommentDTO taskCommentDTO,
                                                            @PathVariable Long businessId) {
        return ResponseEntity.ok(taskCommentService.createTaskComment(taskCommentDTO, businessId));
    }

    @GetMapping("/getAllTaskComments")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<TaskCommentDTO>> getAllTaskComments(@PathVariable Long businessId) {
        return ResponseEntity.ok(taskCommentService.getAllTaskComments(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editTaskComment/{taskCommentId}/{businessId}")
    public ResponseEntity<TaskCommentDTO> editTaskComment(@RequestBody TaskCommentDTO taskCommentDTO,
                                                   @PathVariable Long taskCommentId,
                                                   @PathVariable Long businessId) {
        taskCommentDTO.setId(taskCommentId);
        return ResponseEntity.ok(taskCommentService.updateTaskComment(taskCommentDTO, businessId));
    }

    @DeleteMapping("/deleteTaskComment/{taskCommentId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteTaskComment(
            @PathVariable Long taskCommentId,
            @PathVariable Long businessId) {
        taskCommentService.deleteTaskComment(taskCommentId, businessId);
        return ResponseEntity.noContent().build();
    }
}
