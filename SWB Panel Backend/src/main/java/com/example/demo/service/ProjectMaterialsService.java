package com.example.demo.service;

import com.example.demo.dto.ProjectMaterialsDTO;
import com.example.demo.models.Business;
import com.example.demo.models.Materials;
import com.example.demo.models.ProjectMaterials;
import com.example.demo.models.Projects;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.MaterialsRepository;
import com.example.demo.repository.ProjectMaterialsRepository;
import com.example.demo.repository.ProjectsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectMaterialsService {

    private final ProjectMaterialsRepository projectMaterialsRepository;
    private final ProjectsRepository projectsRepository;
    private final MaterialsRepository materialsRepository;
    private final BusinessRepository businessRepository;

    public ProjectMaterialsDTO createProjectMaterials(ProjectMaterialsDTO dto, Long businessId) {
        ProjectMaterials projectMaterials = new ProjectMaterials();

        Projects projects = projectsRepository
                .findById(dto.getProjectsId())
                .orElseThrow(() -> new RuntimeException("No project found!"));
        projectMaterials.setProjects(projects);

        Materials materials = materialsRepository
                .findById(dto.getMaterialsId())
                .orElseThrow(() -> new RuntimeException("No materials found!"));
        projectMaterials.setMaterials(materials);

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));
        projectMaterials.setBusiness(business);

        projectMaterials.setQuantity(dto.getQuantity());

        ProjectMaterials savedProjectMaterials = projectMaterialsRepository.save(projectMaterials);

        return new ProjectMaterialsDTO(
                savedProjectMaterials.getId(),
                savedProjectMaterials.getProjects().getId(),
                savedProjectMaterials.getMaterials().getId(),
                savedProjectMaterials.getQuantity(),
                savedProjectMaterials.getBusiness().getId()
        );
    }

    public ProjectMaterialsDTO updateProjectMaterials(ProjectMaterialsDTO dto, Long businessId) {
        ProjectMaterials existingProjectMaterials = projectMaterialsRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No project materials found!"));

        if (!existingProjectMaterials.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        existingProjectMaterials.setQuantity(dto.getQuantity());

        ProjectMaterials updateProjectMaterials = projectMaterialsRepository.save(existingProjectMaterials);

        return new ProjectMaterialsDTO(
                updateProjectMaterials.getId(),
                updateProjectMaterials.getProjects().getId(),
                updateProjectMaterials.getMaterials().getId(),
                updateProjectMaterials.getQuantity(),
                updateProjectMaterials.getBusiness().getId()
        );
    }

    public List<ProjectMaterialsDTO> getAllProjectMaterials(Long businessId) {
        return projectMaterialsRepository.findByBusinessId(businessId)
                .stream()
                .map(pm -> new ProjectMaterialsDTO(
                        pm.getId(),
                        pm.getProjects().getId(),
                        pm.getMaterials().getId(),
                        pm.getQuantity(),
                        pm.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteProjectMaterials(Long projectMaterialsId, Long businessId) {
        ProjectMaterials existingProjectMaterials = projectMaterialsRepository
                .findById(projectMaterialsId)
                .orElseThrow(() -> new RuntimeException("No project materials found!"));

        if (!existingProjectMaterials.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        projectMaterialsRepository.delete(existingProjectMaterials);
    }
}