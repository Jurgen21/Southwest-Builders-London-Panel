package com.example.demo.controller;

import com.example.demo.dto.ProjectTeamDTO;
import com.example.demo.dto.ProjectsDTO;
import com.example.demo.service.ProjectTeamService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/projectTeam")
public class ProjectTeamController {

    private final ProjectTeamService projectTeamService;

    @PostMapping("/createProjectTeam/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<ProjectTeamDTO> createProjectTeam(@RequestBody ProjectTeamDTO projectTeamDTO,
                                                            @PathVariable Long businessId) {
        return ResponseEntity.ok(projectTeamService.createProjectTeam(projectTeamDTO, businessId));
    }

    @GetMapping("/getProjectTeams")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<ProjectTeamDTO>> getProjectTeam(@PathVariable Long businessId) {
        return ResponseEntity.ok(projectTeamService.getProjectTeam(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editProjectTeam/{projectTeamId}/{businessId}")
    public ResponseEntity<ProjectTeamDTO> editProjectTeam(@RequestBody ProjectTeamDTO projectTeamDTO,
                                                   @PathVariable Long projectTeamId,
                                                   @PathVariable Long businessId) {
        projectTeamDTO.setId(projectTeamId);
        return ResponseEntity.ok(projectTeamService.updateProjectTeam(projectTeamDTO, businessId));
    }

    @DeleteMapping("/deleteProjectTeam/{projectTeamId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteProjectTeam(
            @PathVariable Long projectTeamId,
            @PathVariable Long businessId) {
        projectTeamService.deleteProjectTeam(projectTeamId, businessId);
        return ResponseEntity.noContent().build();
    }
}
