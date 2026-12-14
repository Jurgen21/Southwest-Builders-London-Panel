package com.example.demo.controller;

import com.example.demo.dto.EmployeeDTO;
import com.example.demo.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("api/employee")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    @PostMapping("/createEmployee/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<EmployeeDTO> createEmployee(@RequestBody EmployeeDTO employeeDTO,
                                                      @PathVariable Long businessId) {
        return ResponseEntity.ok(employeeService.createEmployee(employeeDTO, businessId));
    }

    @GetMapping("/allEmployees/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<EmployeeDTO>> getEmployeeByBusinessId(@PathVariable Long businessId) {
        return ResponseEntity.ok(employeeService.getAllEmployeesByBusinessId(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editEmployee/{employeeId}/{businessId}")
    public ResponseEntity<EmployeeDTO> editEmployee(@RequestBody EmployeeDTO employeeDTO,
                                                     @PathVariable Long employeeId,
                                                     @PathVariable Long businessId) {
        employeeDTO.setId(employeeId);
        return ResponseEntity.ok(employeeService.updateEmployee(employeeDTO, businessId));
    }

    @DeleteMapping("/deleteEmployee/{employeeId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<Void> deleteEmployee(
            @PathVariable Long employeeId,
            @PathVariable Long businessId) {
        employeeService.deleteEmployee(employeeId, businessId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<EmployeeDTO> getMe(Authentication auth) {
        return ResponseEntity.ok(employeeService.getCurrentEmployee(auth.getName()));
    }

    @PutMapping(value = "/updateProfile", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('EMPLOYEE')")
    public ResponseEntity<EmployeeDTO> updateProfile(Authentication auth,
                                                     @RequestParam(required = false) Long phone,
                                                     @RequestParam(required = false) String newPassword,
                                                     @RequestParam(required = false) MultipartFile file) throws IOException {
        return ResponseEntity.ok(employeeService.updateProfile(auth.getName(), phone, newPassword, file));
    }
}
