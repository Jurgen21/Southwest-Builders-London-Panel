package com.example.demo.controller;

import com.example.demo.dto.BusinessDTO;
import com.example.demo.service.BusinessService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/business")
public class BusinessController {

    private final BusinessService businessService;

    @PostMapping("/createBusiness")
    public ResponseEntity<BusinessDTO> createBusiness(@RequestBody BusinessDTO businessDTO) {
        return ResponseEntity.ok(businessService.createBusiness(businessDTO));
    }

    @GetMapping("/getBusinesses")
    @PreAuthorize("hasAuthority('OWNER')")
    public ResponseEntity<List<BusinessDTO>> getBusinesses() {
        return ResponseEntity.ok(businessService.getAllBusinesses());
    }

    @GetMapping("/{businessId}")
    public ResponseEntity<BusinessDTO> getBusinessById(
            @PathVariable Long businessId) {
        return ResponseEntity.ok(
                businessService.getBusinessById(businessId)
        );
    }

    @PutMapping("/editBusiness/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<BusinessDTO> editBusiness(
            @RequestBody BusinessDTO businessDTO,
            @PathVariable Long businessId) {
        businessDTO.setId(businessId);
        return ResponseEntity.ok(businessService.updateBusiness(businessDTO));
    }

    @DeleteMapping("/deleteBusiness/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<Void> deleteBusiness(@PathVariable Long businessId) {
        businessService.deleteBusiness(businessId);
        return ResponseEntity.noContent().build();
    }
}