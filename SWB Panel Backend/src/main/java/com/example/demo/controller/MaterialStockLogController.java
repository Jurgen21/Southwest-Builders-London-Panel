package com.example.demo.controller;

import com.example.demo.dto.MaterialStockLogDTO;
import com.example.demo.dto.MaterialsDTO;
import com.example.demo.models.MaterialStockLog;
import com.example.demo.service.MaterialStockLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/materialStockLog")
public class MaterialStockLogController {

    private final MaterialStockLogService materialStockLogService;

    @PostMapping("/createMaterialStockLog/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<MaterialStockLogDTO> createMaterialStockLog(@RequestBody MaterialStockLogDTO materialStockLogDTO,
                                                                      @PathVariable Long businessId) {
        return ResponseEntity.ok(materialStockLogService.createMaterialStockLog(materialStockLogDTO, businessId));
    }

    @GetMapping("/getMaterialStockLog/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<List<MaterialStockLogDTO>> getAllMaterialStockLog(@PathVariable Long businessId) {
        return ResponseEntity.ok(materialStockLogService.getAllMaterialStockLog(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editMaterialStockLog/{materialStockLogId}/{businessId}")
    public ResponseEntity<MaterialStockLogDTO> editMaterialStockLog(@RequestBody MaterialStockLogDTO materialStockLogDTO,
                                                      @PathVariable Long materialStockLogId,
                                                      @PathVariable Long businessId) {
        materialStockLogDTO.setId(materialStockLogId);
        return ResponseEntity.ok(materialStockLogService.updateMaterialStockLog(materialStockLogDTO, businessId));
    }

    @DeleteMapping("/deleteMaterialStockLog/{materialStockLogId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteMaterialStockLog(
            @PathVariable Long materialStockLogId,
            @PathVariable Long businessId) {
        materialStockLogService.deleteMaterialStockLog(materialStockLogId, businessId);
        return ResponseEntity.noContent().build();
    }
}
