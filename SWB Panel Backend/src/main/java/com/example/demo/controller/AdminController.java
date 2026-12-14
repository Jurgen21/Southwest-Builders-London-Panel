package com.example.demo.controller;

import com.example.demo.dto.AdminDTO.*;
import com.example.demo.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    public ResponseEntity<Stats> stats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/businesses")
    public ResponseEntity<List<BusinessRow>> businesses() {
        return ResponseEntity.ok(adminService.getBusinesses());
    }

    @PutMapping("/businesses/{id}/status")
    public ResponseEntity<Void> setBusinessStatus(@PathVariable Long id, @RequestParam String status) {
        adminService.setBusinessStatus(id, status);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/businesses/{id}")
    public ResponseEntity<Void> deleteBusiness(@PathVariable Long id) {
        adminService.deleteBusiness(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserRow>> users() {
        return ResponseEntity.ok(adminService.getUsers());
    }

    @PutMapping("/users/{id}/enabled")
    public ResponseEntity<Void> setUserEnabled(@PathVariable Long id, @RequestParam boolean value) {
        adminService.setUserEnabled(id, value);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/users/{id}/resetPassword")
    public ResponseEntity<Void> resetPassword(@PathVariable Long id, @RequestBody PasswordRequest body) {
        adminService.resetPassword(id, body.newPassword());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/activity")
    public ResponseEntity<List<ActivityRow>> activity() {
        return ResponseEntity.ok(adminService.getActivity());
    }

    @PutMapping("/profile")
    public ResponseEntity<Void> updateProfile(Authentication auth, @RequestBody ProfileRequest body) {
        adminService.updateProfile(auth.getName(), body.email());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/changePassword")
    public ResponseEntity<Void> changePassword(Authentication auth, @RequestBody PasswordRequest body) {
        adminService.changePassword(auth.getName(), body.newPassword());
        return ResponseEntity.ok().build();
    }
}
