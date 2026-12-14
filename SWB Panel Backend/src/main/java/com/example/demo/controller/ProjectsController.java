package com.example.demo.controller;

import com.example.demo.dto.ProjectNotesDTO;
import com.example.demo.dto.ProjectsDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.ProjectsService;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/projects")
public class ProjectsController {

    private final ProjectsService projectsService;

    @PostMapping("/addProject/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<ProjectsDTO> createProject(@RequestBody ProjectsDTO projectDTO,
                                                     @PathVariable Long businessId) {
        return ResponseEntity.ok(projectsService.createProject(projectDTO, businessId));
    }

    @GetMapping("/getProjects/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<List<ProjectsDTO>> getAllProjects(@PathVariable Long businessId) {
        return ResponseEntity.ok(projectsService.getAllProjects(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editProject/{projectId}/{businessId}")
    public ResponseEntity<ProjectsDTO> editProject(@RequestBody ProjectsDTO projectsDTO,
                                                            @PathVariable Long projectId,
                                                            @PathVariable Long businessId) {
        projectsDTO.setId(projectId);
        return ResponseEntity.ok(projectsService.updateProject(projectsDTO, businessId));
    }

    @DeleteMapping("/deleteProject/{projectId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteProject(
            @PathVariable Long projectId,
            @PathVariable Long businessId) {
        projectsService.deleteProject(projectId, businessId);
        return ResponseEntity.noContent().build();
    }
}
