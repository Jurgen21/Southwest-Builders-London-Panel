package com.example.demo.service;

import com.example.demo.dto.MaterialStockLogDTO;
import com.example.demo.models.*;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.MaterialStockLogRepository;
import com.example.demo.repository.MaterialsRepository;
import com.example.demo.repository.ProjectsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MaterialStockLogService {

    private final MaterialStockLogRepository materialStockLogRepository;
    private final MaterialsRepository materialsRepository;
    private final ProjectsRepository projectsRepository;
    private final BusinessRepository businessRepository;

    public MaterialStockLogDTO createMaterialStockLog(MaterialStockLogDTO dto, Long businessId) {
        MaterialStockLog materialStockLog = new MaterialStockLog();

        Materials materials = materialsRepository
                .findById(dto.getMaterialsId())
                .orElseThrow(() -> new RuntimeException("No material found!"));
        materialStockLog.setMaterials(materials);

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));
        materialStockLog.setBusiness(business);

        Projects project = null;
        if (dto.getProjectId() != null) {
            project = projectsRepository
                    .findById(dto.getProjectId())
                    .orElseThrow(() -> new RuntimeException("No project found!"));
        }
        materialStockLog.setProjects(project);

        materialStockLog.setQuantityChange(dto.getQuantityChange());
        materialStockLog.setType(dto.getType());
        materialStockLog.setDate(LocalDateTime.now());

        MaterialStockLog savedMaterialStockLog = materialStockLogRepository.save(materialStockLog);

        Long projectId = savedMaterialStockLog.getProjects() != null
                ? savedMaterialStockLog.getProjects().getId()
                : null;

        return new MaterialStockLogDTO(
                savedMaterialStockLog.getId(),
                savedMaterialStockLog.getMaterials().getId(),
                projectId,
                savedMaterialStockLog.getQuantityChange(),
                savedMaterialStockLog.getType(),
                savedMaterialStockLog.getDate(),
                savedMaterialStockLog.getBusiness().getId()
        );
    }

    public MaterialStockLogDTO updateMaterialStockLog(MaterialStockLogDTO dto, Long businessId) {
        MaterialStockLog existing = materialStockLogRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No material stock log found!"));

        if (!existing.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        if (dto.getProjectId() != null) {
            if (existing.getProjects() == null ||
                    !existing.getProjects().getId().equals(dto.getProjectId())) {
                throw new RuntimeException("Unauthorized project change!");
            }
        }

        existing.setQuantityChange(dto.getQuantityChange());
        existing.setType(dto.getType());

        MaterialStockLog updated = materialStockLogRepository.save(existing);

        Long projectId = updated.getProjects() != null
                ? updated.getProjects().getId()
                : null;

        return new MaterialStockLogDTO(
                updated.getId(),
                updated.getMaterials().getId(),
                projectId,
                updated.getQuantityChange(),
                updated.getType(),
                updated.getDate(),
                updated.getBusiness().getId()
        );
    }

    public List<MaterialStockLogDTO> getAllMaterialStockLog(Long businessId) {
        return materialStockLogRepository.findByBusinessId(businessId)
                .stream()
                .map(materialStockLog -> {
                    Long projectId = materialStockLog.getProjects() != null
                            ? materialStockLog.getProjects().getId()
                            : null;

                    return new MaterialStockLogDTO(
                            materialStockLog.getId(),
                            materialStockLog.getMaterials().getId(),
                            projectId,
                            materialStockLog.getQuantityChange(),
                            materialStockLog.getType(),
                            materialStockLog.getDate(),
                            materialStockLog.getBusiness().getId()
                    );
                })
                .collect(Collectors.toList());
    }

    public void deleteMaterialStockLog(Long materialStockLogId, Long businessId) {
        MaterialStockLog existingMaterialStockLog = materialStockLogRepository
                .findById(materialStockLogId)
                .orElseThrow(() -> new RuntimeException("No material stock log found!"));

        if (!existingMaterialStockLog.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        materialStockLogRepository.delete(existingMaterialStockLog);
    }
}