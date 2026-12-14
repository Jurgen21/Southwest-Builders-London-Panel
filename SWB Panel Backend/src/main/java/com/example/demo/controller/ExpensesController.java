package com.example.demo.controller;

import com.example.demo.dto.EmployeeDTO;
import com.example.demo.dto.ExpensesDTO;
import com.example.demo.service.ExpensesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("api/expenses")
public class ExpensesController {

    private final ExpensesService expensesService;

    @PostMapping("/createExpense/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<ExpensesDTO> createExpenses(@RequestParam("file") MultipartFile file,
                                                      @ModelAttribute ExpensesDTO expensesDTO,
                                                      @PathVariable Long businessId) {
        return ResponseEntity.ok(expensesService.createFile(file, expensesDTO, businessId));
    }

    @GetMapping("/getExpenses/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    public ResponseEntity<List<ExpensesDTO>> getAllExpenses(@PathVariable Long businessId) {
        return ResponseEntity.ok(expensesService.getAllExpenses(businessId));
    }

    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN')")
    @PutMapping("/editExpenses/{expensesId}/{businessId}")
    public ResponseEntity<ExpensesDTO> editExpenses(@RequestParam("file") MultipartFile file,
                                                    @RequestBody ExpensesDTO expensesDTO,
                                                    @PathVariable Long expensesId,
                                                    @PathVariable Long businessId) {
        expensesDTO.setId(expensesId);
        return ResponseEntity.ok(expensesService.updateFile(file, expensesDTO, businessId));
    }

    @DeleteMapping("/deleteExpense/{expenseId}/{businessId}")
    @PreAuthorize("hasAnyAuthority('OWNER', 'ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteExpense(
            @PathVariable Long expenseId,
            @PathVariable Long businessId) {
        expensesService.deleteExpenses(expenseId, businessId);
        return ResponseEntity.noContent().build();
    }
}
