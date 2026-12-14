package com.example.demo.controller;

import com.example.demo.dto.MessagesDTO;
import com.example.demo.dto.ProjectFileDTO;
import com.example.demo.service.ProjectFileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/projectFile")
@RequiredArgsConstructor
public class ProjectFileController {

    private final ProjectFileService projectFileService;

    @PostMapping("/createProjectFile/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<ProjectFileDTO> createProjectFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("projectId") Long projectId,
            @RequestParam("businessId") Long businessId
            ) {
        return ResponseEntity.ok(projectFileService.saveFile(file, projectId, businessId));
    }

    @GetMapping("/getProjectFiles/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<ProjectFileDTO>> allProjectFiles(@PathVariable Long businessId) {
        return ResponseEntity.ok(projectFileService.getAllFiles(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editMessageAttachment/{projectFileId}/{businessId}")
    public ResponseEntity<ProjectFileDTO> editProjectFile(@RequestParam("file") MultipartFile file,
                                                   @RequestParam("projectId") Long projectId,
                                                   @RequestParam("businessId") Long businessId) {
        return ResponseEntity.ok(projectFileService.updateFile(file,projectId ,businessId));
    }

    @DeleteMapping("/deleteProjectFile/{fileId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteProjectFile(
            @PathVariable Long fileId,
            @PathVariable Long businessId) {
        projectFileService.deleteProjectFile(fileId, businessId);
        return ResponseEntity.noContent().build();
    }
}
