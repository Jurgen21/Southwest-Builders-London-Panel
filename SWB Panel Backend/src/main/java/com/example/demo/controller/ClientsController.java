package com.example.demo.controller;

import com.example.demo.dto.AttendanceDTO;
import com.example.demo.dto.ClientsDTO;
import com.example.demo.service.ClientsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients")
@RequiredArgsConstructor
public class ClientsController {

    private final ClientsService clientsService;

    @PostMapping("/createClient/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<ClientsDTO> createClient(@RequestBody ClientsDTO clientsDTO,
                                                   @PathVariable Long businessId) {
        return ResponseEntity.ok(clientsService.createClient(clientsDTO, businessId));
    }

    @GetMapping("/getClient/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<List<ClientsDTO>> getAllClients(@PathVariable Long businessId) {
        return ResponseEntity.ok(clientsService.getAllClients(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editClient/{clientId}/{businessId}")
    public ResponseEntity<ClientsDTO> editClient(@RequestBody ClientsDTO clientsDTO,
                                                     @PathVariable Long clientId,
                                                     @PathVariable Long businessId) {
        clientsDTO.setId(clientId);
        return ResponseEntity.ok(clientsService.updateClient(clientsDTO, businessId));
    }

    @DeleteMapping("/deleteClient/{clientId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteClient(
            @PathVariable Long clientId,
            @PathVariable Long businessId) {
        clientsService.deleteClient(clientId, businessId);
        return ResponseEntity.noContent().build();
    }
}
