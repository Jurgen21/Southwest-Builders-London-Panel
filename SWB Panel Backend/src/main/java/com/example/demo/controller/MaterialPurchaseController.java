package com.example.demo.controller;

import com.example.demo.dto.InvoicesDTO;
import com.example.demo.dto.MaterialPurchaseDTO;
import com.example.demo.service.MaterialPurchasesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/materialPurchase")
public class MaterialPurchaseController {

    private final MaterialPurchasesService materialPurchasesService;

    @PostMapping("/createMaterialPurchase/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<MaterialPurchaseDTO> createMaterialPurchase(@RequestBody MaterialPurchaseDTO materialPurchaseDTO,
                                                                      @PathVariable Long businessId) {
        return ResponseEntity.ok(materialPurchasesService.createMaterialPurchase(materialPurchaseDTO, businessId));
    }

    @GetMapping("/getMaterialPurchases/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<MaterialPurchaseDTO>> getAllMaterialPurchases(@PathVariable Long businessId) {
        return ResponseEntity.ok(materialPurchasesService.getAllMaterialPurchases(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editMaterialPurchase/{materialPurchaseId}/{businessId}")
    public ResponseEntity<MaterialPurchaseDTO> editMaterialPurchase(@RequestBody MaterialPurchaseDTO materialPurchaseDTO,
                                                    @PathVariable Long materialPurchaseId,
                                                    @PathVariable Long businessId) {
        materialPurchaseDTO.setId(materialPurchaseId);
        return ResponseEntity.ok(materialPurchasesService.updateMaterialPurchase(materialPurchaseDTO, businessId));
    }

    @DeleteMapping("/deleteMaterialPurchase/{materialPurchaseId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteMaterialPurchase(
            @PathVariable Long materialPurchaseId,
            @PathVariable Long businessId) {
        materialPurchasesService.deleteMaterialPurchase(materialPurchaseId, businessId);
        return ResponseEntity.noContent().build();
    }
}
