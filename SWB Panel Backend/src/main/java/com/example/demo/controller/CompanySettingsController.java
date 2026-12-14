package com.example.demo.controller;

import com.example.demo.dto.ClientsDTO;
import com.example.demo.dto.CompanySettingsDTO;
import com.example.demo.service.CompanySettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/companySettings")
public class CompanySettingsController {

    private final CompanySettingsService companySettingsService;

    @PostMapping(value = "/createCompanySettings/{businessId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<CompanySettingsDTO> createCompanySettings(
            @RequestParam("file") MultipartFile file,
            @RequestParam("companyName") String businessName,
            @RequestParam("address") String address,
            @RequestParam("registrationNumber") String registrationNumber,
            @RequestParam("email") String email,
            @RequestParam("number") String number,
            @PathVariable Long businessId) {

        CompanySettingsDTO dto = new CompanySettingsDTO();
        dto.setBusinessName(businessName);
        dto.setAddress(address);
        dto.setRegistrationNumber(registrationNumber);
        dto.setEmail(email);
        dto.setNumber(number);

        return ResponseEntity.ok(companySettingsService.uploadFile(file, dto, businessId));
    }

    @GetMapping("/getCompanySettings/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<List<CompanySettingsDTO>> getAllCompanySettings(@PathVariable Long businessId) {
        return ResponseEntity.ok(companySettingsService.getAllCompanySettings(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping(value = "/updateCompanySettings/{companySettingsId}/{businessId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CompanySettingsDTO> editCompanySettings(
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam("companyName") String businessName,
            @RequestParam("address") String address,
            @RequestParam("registrationNumber") String registrationNumber,
            @RequestParam("email") String email,
            @RequestParam("number") String number,
            @PathVariable Long companySettingsId,
            @PathVariable Long businessId) {

        CompanySettingsDTO dto = new CompanySettingsDTO();
        dto.setId(companySettingsId);
        dto.setBusinessName(businessName);
        dto.setAddress(address);
        dto.setRegistrationNumber(registrationNumber);
        dto.setEmail(email);
        dto.setNumber(number);

        return ResponseEntity.ok(companySettingsService.updateCompanySettings(file, dto, businessId));
    }

    @DeleteMapping("/deleteCompanySettings/{companySettingsId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteCompanySettings(
            @PathVariable Long companySettingsId,
            @PathVariable Long businessId) {
        companySettingsService.deleteCompanySettings(companySettingsId, businessId);
        return ResponseEntity.noContent().build();
    }
}
