package com.example.demo.controller;

import com.example.demo.dto.ProjectMaterialsDTO;
import com.example.demo.dto.ProjectNotesDTO;
import com.example.demo.service.ProjectNotesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/projectNotes")
public class ProjectNotesController {

    private final ProjectNotesService projectNotesService;

    @PostMapping("/createProjectNote/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<ProjectNotesDTO> createProjectNotes(@RequestBody ProjectNotesDTO projectNotesDTO,
                                                              @PathVariable Long businessId) {
        return ResponseEntity.ok(projectNotesService.createProjectNote(projectNotesDTO, businessId));
    }

    @GetMapping("/getProjectNotes/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<ProjectNotesDTO>> getAllProjectNotes(@PathVariable Long businessId) {
        return ResponseEntity.ok(projectNotesService.getProjectNotes(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editProjectNotes/{projectNotesId}/{businessId}")
    public ResponseEntity<ProjectNotesDTO> editProjectNotes(@RequestBody ProjectNotesDTO projectNotesDTO,
                                                                    @PathVariable Long projectNotesId,
                                                                    @PathVariable Long businessId) {
        projectNotesDTO.setId(projectNotesId);
        return ResponseEntity.ok(projectNotesService.updateProjectNote(projectNotesDTO, businessId));
    }

    @DeleteMapping("/deleteProjectNote/{projectNoteId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteProjectNote(
            @PathVariable Long projectNoteId,
            @PathVariable Long businessId) {
        projectNotesService.deleteProjectNote(projectNoteId, businessId);
        return ResponseEntity.noContent().build();
    }
}
