package com.example.demo.service;

import com.example.demo.dto.MaterialsDTO;
import com.example.demo.models.Business;
import com.example.demo.models.Materials;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.MaterialsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MaterialsService {

    private final MaterialsRepository materialsRepository;
    private final BusinessRepository businessRepository;

    public MaterialsDTO createMaterialInfo(MaterialsDTO dto, Long businessId) {
        Materials materials = new Materials();
        materials.setName(dto.getName());
        materials.setSupplier(dto.getSupplier());
        materials.setUnitCost(dto.getUnitCost());
        materials.setQuantity(dto.getQuantity());

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));
        materials.setBusiness(business);

        Materials saveMaterials = materialsRepository.save(materials);

        return new MaterialsDTO(
                saveMaterials.getId(),
                saveMaterials.getName(),
                saveMaterials.getSupplier(),
                saveMaterials.getUnitCost(),
                saveMaterials.getQuantity(),
                saveMaterials.getBusiness().getId()
        );
    }

    public MaterialsDTO updateMaterialInfo(MaterialsDTO dto, Long businessId) {
        Materials existingMaterials = materialsRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No materials found!"));

        if (!existingMaterials.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        existingMaterials.setName(dto.getName());
        existingMaterials.setSupplier(dto.getSupplier());
        existingMaterials.setUnitCost(dto.getUnitCost());

        Materials updateMaterials = materialsRepository.save(existingMaterials);

        return new MaterialsDTO(
                updateMaterials.getId(),
                updateMaterials.getName(),
                updateMaterials.getSupplier(),
                updateMaterials.getUnitCost(),
                updateMaterials.getQuantity(),
                updateMaterials.getBusiness().getId()
        );
    }

    public List<MaterialsDTO> getAllMaterials(Long businessId) {
        return materialsRepository.findByBusinessId(businessId)
                .stream()
                .map(materials -> new MaterialsDTO(
                        materials.getId(),
                        materials.getName(),
                        materials.getSupplier(),
                        materials.getUnitCost(),
                        materials.getQuantity(),
                        materials.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteMaterials(Long materialsId, Long businessId) {
        Materials existingMaterials = materialsRepository
                .findById(materialsId)
                .orElseThrow(() -> new RuntimeException("No materials found!"));

        if (!existingMaterials.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        materialsRepository.delete(existingMaterials);
    }
}