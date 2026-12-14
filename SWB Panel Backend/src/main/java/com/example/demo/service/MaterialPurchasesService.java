package com.example.demo.service;

import com.example.demo.dto.MaterialPurchaseDTO;
import com.example.demo.models.*;
import com.example.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MaterialPurchasesService {

    private final MaterialPurchaseRepository materialPurchaseRepository;
    private final MaterialsRepository materialsRepository;
    private final BusinessRepository businessRepository;
    private final ExpensesRepository expensesRepository;
    private final ProjectsRepository projectsRepository;

    public MaterialPurchaseDTO createMaterialPurchase(MaterialPurchaseDTO dto, Long businessId) {
        MaterialPurchases materialPurchases = new MaterialPurchases();

        Materials materials = materialsRepository
                .findById(dto.getMaterialId())
                .orElseThrow(() -> new RuntimeException("No material found!"));

        Projects project = projectsRepository
                .findById(dto.getProjectId())
                .orElseThrow(() -> new RuntimeException("No project found!"));

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));

        Expenses expense = expensesRepository
                .findById(dto.getExpenseId())
                .orElseThrow(() -> new RuntimeException("No expense found!"));

        materialPurchases.setMaterials(materials);
        materialPurchases.setBusiness(business);
        materialPurchases.setExpense(expense);
        materialPurchases.setProject(project);
        materialPurchases.setQuantity(dto.getQuantity());
        materialPurchases.setDate(LocalDate.now());
        materialPurchases.setUnitPrice(dto.getUnitPrice());

        MaterialPurchases savedMaterialPurchases = materialPurchaseRepository.save(materialPurchases);

        return new MaterialPurchaseDTO(
                savedMaterialPurchases.getId(),
                savedMaterialPurchases.getMaterials().getId(),
                savedMaterialPurchases.getProject().getId(),
                savedMaterialPurchases.getQuantity(),
                savedMaterialPurchases.getUnitPrice(),
                savedMaterialPurchases.getDate(),
                savedMaterialPurchases.getBusiness().getId(),
                savedMaterialPurchases.getExpense().getId()
        );
    }

    public MaterialPurchaseDTO updateMaterialPurchase(MaterialPurchaseDTO dto, Long businessId) {
        MaterialPurchases existing = materialPurchaseRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No material purchase found!"));

        if (!existing.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        if (!existing.getMaterials().getId().equals(dto.getMaterialId())) {
            throw new RuntimeException("Material change not allowed!");
        }

        if (!existing.getProject().getId().equals(dto.getProjectId())) {
            throw new RuntimeException("Project change not allowed!");
        }

        if (!existing.getExpense().getId().equals(dto.getExpenseId())) {
            throw new RuntimeException("Expense change not allowed!");
        }

        existing.setQuantity(dto.getQuantity());
        existing.setDate(dto.getDate());
        existing.setUnitPrice(dto.getUnitPrice());

        MaterialPurchases updated = materialPurchaseRepository.save(existing);

        return new MaterialPurchaseDTO(
                updated.getId(),
                updated.getMaterials().getId(),
                updated.getProject().getId(),
                updated.getQuantity(),
                updated.getUnitPrice(),
                updated.getDate(),
                updated.getBusiness().getId(),
                updated.getExpense().getId()
        );
    }

    public List<MaterialPurchaseDTO> getAllMaterialPurchases(Long businessId) {
        return materialPurchaseRepository.findByBusinessId(businessId)
                .stream()
                .map(mp -> new MaterialPurchaseDTO(
                        mp.getId(),
                        mp.getMaterials().getId(),
                        mp.getProject().getId(),
                        mp.getQuantity(),
                        mp.getUnitPrice(),
                        mp.getDate(),
                        mp.getBusiness().getId(),
                        mp.getExpense().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteMaterialPurchase(Long materialPurchaseId, Long businessId) {
        MaterialPurchases existingMaterialPurchase = materialPurchaseRepository
                .findById(materialPurchaseId)
                .orElseThrow(() -> new RuntimeException("No material purchase found!"));

        if (!existingMaterialPurchase.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        materialPurchaseRepository.delete(existingMaterialPurchase);
    }
}