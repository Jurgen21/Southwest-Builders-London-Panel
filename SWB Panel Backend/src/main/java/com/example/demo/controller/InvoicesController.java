package com.example.demo.controller;

import com.example.demo.dto.ExpensesDTO;
import com.example.demo.dto.InvoicesDTO;
import com.example.demo.service.InvoicesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/invoices")
public class InvoicesController {

    private final InvoicesService invoicesService;

    @PostMapping("/createInvoice/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<InvoicesDTO> createInvoice(
            @RequestParam("file") MultipartFile file,
            @ModelAttribute InvoicesDTO invoicesDTO,
            @PathVariable Long businessId) {


        return ResponseEntity.ok(invoicesService.saveFile(file, invoicesDTO, businessId));
    }

    @GetMapping("/getInvoices/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<List<InvoicesDTO>> getAllInvoices(@PathVariable Long businessId) {
        return ResponseEntity.ok(invoicesService.getAllInvoices(businessId));
    }

    @PutMapping("/editInvoice/{invoicesId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<InvoicesDTO> editInvoices(
            @RequestParam("file") MultipartFile file,
            @ModelAttribute InvoicesDTO invoicesDTO,
            @PathVariable Long invoicesId,
            @PathVariable Long businessId) {
        invoicesDTO.setId(invoicesId);
        return ResponseEntity.ok(invoicesService.updateInvoice(file, invoicesDTO, businessId));
    }

    @DeleteMapping("/deleteInvoice/{invoiceId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteInvoice(
            @PathVariable Long invoiceId,
            @PathVariable Long businessId) {
        invoicesService.deleteInvoice(invoiceId, businessId);
        return ResponseEntity.noContent().build();
    }
}
