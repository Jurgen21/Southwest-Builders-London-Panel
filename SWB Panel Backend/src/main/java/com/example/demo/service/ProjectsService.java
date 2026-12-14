package com.example.demo.service;

import com.example.demo.dto.ProjectsDTO;
import com.example.demo.models.Business;
import com.example.demo.models.Clients;
import com.example.demo.models.Employee;
import com.example.demo.models.Projects;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.ClientsRepository;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.ProjectsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class ProjectsService {

    private final ProjectsRepository projectsRepository;
    private final ClientsRepository clientsRepository;
    private final BusinessRepository businessRepository;
    private final EmployeeRepository employeeRepository;

    public ProjectsDTO createProject(ProjectsDTO dto, Long businessId) {
        Projects project = new Projects();
        project.setName(dto.getName());
        project.setBudget(dto.getBudget());
        project.setTimelineStart(dto.getTimelineStart());
        project.setTimelineEnd(dto.getTimelineEnd());
        project.setStatus(dto.getStatus());
        project.setProgress(dto.getProgress());

        Clients client = clientsRepository
                .findById(dto.getClientId())
                .orElseThrow(() -> new RuntimeException("Client not found"));
        project.setClient(client);

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));
        project.setBusiness(business);

        Employee employee = employeeRepository
                .findById(dto.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("No employee found!"));
        project.setEmployee(employee);

        Projects savedProject = projectsRepository.save(project);

        return new ProjectsDTO(
                savedProject.getId(),
                savedProject.getClient().getId(),
                savedProject.getClient().getFirstName() + " " + savedProject.getClient().getLastName(),
                savedProject.getName(),
                savedProject.getBudget(),
                savedProject.getTimelineStart(),
                savedProject.getTimelineEnd(),
                savedProject.getStatus(),
                savedProject.getProgress(),
                savedProject.getBusiness().getId(),
                savedProject.getEmployee().getId()
        );
    }

    public ProjectsDTO updateProject(ProjectsDTO dto, Long businessId) {
        Projects existingProject = projectsRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No project found!"));

        if (!existingProject.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        existingProject.setName(dto.getName());
        existingProject.setBudget(dto.getBudget());
        existingProject.setTimelineStart(dto.getTimelineStart());
        existingProject.setTimelineEnd(dto.getTimelineEnd());
        existingProject.setStatus(dto.getStatus());
        existingProject.setProgress(dto.getProgress());

        Projects updateProject = projectsRepository.save(existingProject);

        return new ProjectsDTO(
                updateProject.getId(),
                updateProject.getClient().getId(),
                updateProject.getClient().getFirstName() + " " + updateProject.getClient().getLastName(),
                updateProject.getName(),
                updateProject.getBudget(),
                updateProject.getTimelineStart(),
                updateProject.getTimelineEnd(),
                updateProject.getStatus(),
                updateProject.getProgress(),
                updateProject.getBusiness().getId(),
                updateProject.getEmployee().getId()
        );
    }

    public List<ProjectsDTO> getAllProjects(Long businessId) {
        return projectsRepository.findByBusinessId(businessId)
                .stream()
                .map(projects -> new ProjectsDTO(
                        projects.getId(),
                        projects.getClient().getId(),
                        projects.getClient().getFirstName() + " " + projects.getClient().getLastName(),
                        projects.getName(),
                        projects.getBudget(),
                        projects.getTimelineStart(),
                        projects.getTimelineEnd(),
                        projects.getStatus(),
                        projects.getProgress(),
                        projects.getBusiness().getId(),
                        projects.getEmployee().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteProject(Long projectId, Long businessId) {
        Projects existingProject = projectsRepository
                .findById(projectId)
                .orElseThrow(() -> new RuntimeException("No project found!"));

        if (!existingProject.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        projectsRepository.delete(existingProject);
    }
}