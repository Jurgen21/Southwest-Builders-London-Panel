package com.example.demo.service;

import com.example.demo.dto.ProjectNotesDTO;
import com.example.demo.models.Business;
import com.example.demo.models.Employee;
import com.example.demo.models.ProjectNotes;
import com.example.demo.models.Projects;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.ProjectNotesRepository;
import com.example.demo.repository.ProjectsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectNotesService {

    private final ProjectNotesRepository projectNotesRepository;
    private final ProjectsRepository projectsRepository;
    private final EmployeeRepository employeeRepository;
    private final BusinessRepository businessRepository;

    public ProjectNotesDTO createProjectNote(ProjectNotesDTO dto, Long businessId) {
        ProjectNotes projectNotes = new ProjectNotes();
        projectNotes.setNotes(dto.getNotes());

        Projects projects = projectsRepository
                .findById(dto.getProjectsId())
                .orElseThrow(() -> new RuntimeException("Project not found"));
        projectNotes.setProjects(projects);

        Employee employee = employeeRepository
                .findById(dto.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        projectNotes.setEmployee(employee);

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));
        projectNotes.setBusiness(business);

        projectNotes.setCreatedAt(LocalDateTime.now());
        projectNotes.setUpdatedAt(LocalDateTime.now());

        ProjectNotes savedProjectNotes = projectNotesRepository.save(projectNotes);

        return new ProjectNotesDTO(
                savedProjectNotes.getId(),
                savedProjectNotes.getProjects().getId(),
                savedProjectNotes.getEmployee().getId(),
                savedProjectNotes.getNotes(),
                savedProjectNotes.getCreatedAt(),
                savedProjectNotes.getUpdatedAt(),
                savedProjectNotes.getBusiness().getId()
        );
    }

    public ProjectNotesDTO updateProjectNote(ProjectNotesDTO dto, Long businessId) {
        ProjectNotes existingProjectNotes = projectNotesRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No project notes found!"));

        if (!existingProjectNotes.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        existingProjectNotes.setNotes(dto.getNotes());
        existingProjectNotes.setUpdatedAt(LocalDateTime.now());

        ProjectNotes updatedProjectNotes = projectNotesRepository.save(existingProjectNotes);

        return new ProjectNotesDTO(
                updatedProjectNotes.getId(),
                updatedProjectNotes.getProjects().getId(),
                updatedProjectNotes.getEmployee().getId(),
                updatedProjectNotes.getNotes(),
                updatedProjectNotes.getCreatedAt(),
                updatedProjectNotes.getUpdatedAt(),
                updatedProjectNotes.getBusiness().getId()
        );
    }

    public List<ProjectNotesDTO> getProjectNotes(Long businessId) {
        return projectNotesRepository.findByBusinessId(businessId)
                .stream()
                .map(projectNotes -> new ProjectNotesDTO(
                        projectNotes.getId(),
                        projectNotes.getProjects().getId(),
                        projectNotes.getEmployee().getId(),
                        projectNotes.getNotes(),
                        projectNotes.getCreatedAt(),
                        projectNotes.getUpdatedAt(),
                        projectNotes.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteProjectNote(Long projectNoteId, Long businessId) {
        ProjectNotes existingProjectNotes = projectNotesRepository
                .findById(projectNoteId)
                .orElseThrow(() -> new RuntimeException("No project note found!"));

        if (!existingProjectNotes.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        projectNotesRepository.delete(existingProjectNotes);
    }
}