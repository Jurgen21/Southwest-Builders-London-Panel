package com.example.demo.controller;

import com.example.demo.dto.TaskCommentDTO;
import com.example.demo.dto.TasksDTO;
import com.example.demo.service.TasksService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("api/tasks")
public class TasksController {

    private final TasksService tasksService;

    @PostMapping("/createTask/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<TasksDTO> createTask(@RequestBody TasksDTO tasksDTO,
                                               @PathVariable Long businessId) {
        return ResponseEntity.ok(tasksService.createTask(tasksDTO, businessId));
    }

    @GetMapping("/getTasks/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<TasksDTO>> getAllTasks(@PathVariable Long businessId) {
        return ResponseEntity.ok(tasksService.getAllTasks(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editTask/{taskId}/{businessId}")
    public ResponseEntity<TasksDTO> editTaskComment(@RequestBody TasksDTO tasksDTO,
                                                          @PathVariable Long taskId,
                                                          @PathVariable Long businessId) {
        tasksDTO.setId(taskId);
        return ResponseEntity.ok(tasksService.updateTasks(tasksDTO, businessId));
    }

    @DeleteMapping("/deleteTask/{taskId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteTask(
            @PathVariable Long taskId,
            @PathVariable Long businessId) {
        tasksService.deleteTask(taskId, businessId);
        return ResponseEntity.noContent().build();
    }
}
