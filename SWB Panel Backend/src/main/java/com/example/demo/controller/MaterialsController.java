package com.example.demo.controller;

import com.example.demo.dto.MaterialsDTO;
import com.example.demo.service.MaterialsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/materials")
public class MaterialsController {

    private final MaterialsService materialsService;

    @PostMapping("/createMaterials/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<MaterialsDTO> createMaterials(@RequestBody MaterialsDTO materialsDTO,
                                                        @PathVariable Long businessId) {
        return ResponseEntity.ok(materialsService.createMaterialInfo(materialsDTO, businessId));
    }

    @GetMapping("/getMaterials/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<MaterialsDTO>> getAllMaterials(@PathVariable Long businessId) {
        return ResponseEntity.ok(materialsService.getAllMaterials(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editMaterials/{materialsId}/{businessId}")
    public ResponseEntity<MaterialsDTO> editMaterials(@RequestBody MaterialsDTO materialsDTO,
                                                                    @PathVariable Long materialsId,
                                                                    @PathVariable Long businessId) {
        materialsDTO.setId(materialsId);
        return ResponseEntity.ok(materialsService.updateMaterialInfo(materialsDTO, businessId));
    }

    @DeleteMapping("/deleteMaterials/{materialsId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteMaterials(
            @PathVariable Long materialsId,
            @PathVariable Long businessId) {
        materialsService.deleteMaterials(materialsId, businessId);
        return ResponseEntity.noContent().build();
    }
}
