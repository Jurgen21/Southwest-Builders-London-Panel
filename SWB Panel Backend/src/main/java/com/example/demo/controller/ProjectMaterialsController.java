package com.example.demo.controller;

import com.example.demo.dto.MessagesDTO;
import com.example.demo.dto.ProjectMaterialsDTO;
import com.example.demo.service.ProjectMaterialsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/projectMaterials")
public class ProjectMaterialsController {
    private final ProjectMaterialsService projectMaterialsService;

    @PostMapping("/createProjectMaterial/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<ProjectMaterialsDTO> createProjectMaterial(@RequestBody ProjectMaterialsDTO projectMaterialsDTO,
                                                                     @PathVariable Long businessId) {
        return ResponseEntity.ok(projectMaterialsService.createProjectMaterials(projectMaterialsDTO, businessId));
    }

    @GetMapping("/getProjectMaterials/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<ProjectMaterialsDTO>> getAllProjectMaterials(@PathVariable Long businessId) {
        return ResponseEntity.ok(projectMaterialsService.getAllProjectMaterials(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editProjectMaterials/{projectMaterialsId}/{businessId}")
    public ResponseEntity<ProjectMaterialsDTO> editProjectMaterials(@RequestBody ProjectMaterialsDTO projectMaterialsDTO,
                                                   @PathVariable Long projectMaterialsId,
                                                   @PathVariable Long businessId) {
        projectMaterialsDTO.setId(projectMaterialsId);
        return ResponseEntity.ok(projectMaterialsService.updateProjectMaterials(projectMaterialsDTO, businessId));
    }

    @DeleteMapping("/deleteProjectMaterials/{projectMaterialsId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteProjectMaterials(
            @PathVariable Long projectMaterialsId,
            @PathVariable Long businessId) {
        projectMaterialsService.deleteProjectMaterials(projectMaterialsId, businessId);
        return ResponseEntity.noContent().build();
    }
}
