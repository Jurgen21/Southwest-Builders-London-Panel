package com.example.demo.service;

import com.example.demo.dto.ProjectTeamDTO;
import com.example.demo.dto.ProjectsDTO;
import com.example.demo.models.Business;
import com.example.demo.models.Employee;
import com.example.demo.models.ProjectTeam;
import com.example.demo.models.Projects;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.ProjectTeamRepository;
import com.example.demo.repository.ProjectsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class ProjectTeamService {

    private final ProjectTeamRepository projectTeamRepository;
    private final ProjectsRepository projectsRepository;
    private final EmployeeRepository employeeRepository;
    private final BusinessRepository businessRepository;

    public ProjectTeamDTO createProjectTeam(ProjectTeamDTO dto, Long businessId) {
        ProjectTeam projectTeam = new ProjectTeam();

        Projects projects = projectsRepository
                .findById(dto.getProjectId())
                .orElseThrow(() -> new RuntimeException("Project not found!"));
        projectTeam.setProjects(projects);

        Employee employee = employeeRepository
                .findById(dto.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found!"));
        projectTeam.setEmployee(employee);

        Business business = businessRepository
                .findById(dto.getBusinessId())
                .orElseThrow(() -> new RuntimeException("No business found!"));
        projectTeam.setBusiness(business);

        ProjectTeam savedProjectTeam = projectTeamRepository.save(projectTeam);

        return new ProjectTeamDTO(
                savedProjectTeam.getId(),
                savedProjectTeam.getProjects().getId(),
                savedProjectTeam.getEmployee().getId(),
                savedProjectTeam.getBusiness().getId()
        );
    }

    public ProjectTeamDTO updateProjectTeam(ProjectTeamDTO dto, Long businessId) {

        ProjectTeam existing = projectTeamRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("Project team not found"));

        if (!existing.getBusiness().getId().equals(dto.getBusinessId())) {
            throw new RuntimeException("Unauthorized access!");
        }

        Projects project = projectsRepository
                .findById(dto.getProjectId())
                .orElseThrow(() -> new RuntimeException("Project not found"));

        Employee employee = employeeRepository
                .findById(dto.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        existing.setProjects(project);
        existing.setEmployee(employee);

        ProjectTeam updated = projectTeamRepository.save(existing);

        return new ProjectTeamDTO(
                updated.getId(),
                updated.getProjects().getId(),
                updated.getEmployee().getId(),
                updated.getBusiness().getId()
        );
    }

    public List<ProjectTeamDTO> getProjectTeam(Long businessId) {
        return projectTeamRepository.findByBusinessId(businessId)
                .stream()
                .map(
                        projectTeam -> new ProjectTeamDTO(
                                projectTeam.getId(),
                                projectTeam.getProjects().getId(),
                                projectTeam.getEmployee().getId(),
                                projectTeam.getBusiness().getId()
                        )
                )
                .collect(Collectors.toList());
    }

    public void deleteProjectTeam(Long projectTeamId, Long businessId) {
        ProjectTeam existingProjectTeam = projectTeamRepository
                .findById(projectTeamId)
                .orElseThrow(() -> new RuntimeException("No project team found!"));

        if (!existingProjectTeam.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        projectTeamRepository.delete(existingProjectTeam);
    }
}
