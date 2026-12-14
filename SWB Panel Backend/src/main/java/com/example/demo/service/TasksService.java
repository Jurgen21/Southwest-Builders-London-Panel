package com.example.demo.service;

import com.example.demo.dto.TasksDTO;
import com.example.demo.models.*;
import com.example.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TasksService {

    private final TasksRepository tasksRepository;
    private final ProjectsRepository projectsRepository;
    private final EmployeeRepository employeeRepository;
    private final BusinessRepository businessRepository;
    private final ClientsRepository clientsRepository;

    public TasksDTO createTask(TasksDTO dto, Long businessId) {
        Projects projects = projectsRepository
                .findById(dto.getProjectId())
                .orElseThrow(() -> new RuntimeException("Project not found"));

        Employee employee = employeeRepository
                .findById(dto.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        Clients client = clientsRepository
                .findById(dto.getClientId())
                .orElseThrow(() -> new RuntimeException("Client not found"));

        Tasks tasks = new Tasks();
        tasks.setProjects(projects);
        tasks.setEmployee(employee);
        tasks.setClient(client);
        tasks.setTitle(dto.getTaskName());
        tasks.setStatus(dto.getStatus());
        tasks.setPriority(dto.getPriority());
        tasks.setDueDate(dto.getDueDate());
        tasks.setTaskDate(LocalDateTime.now());
        tasks.setDescription(dto.getDescription());

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));
        tasks.setBusiness(business);

        Tasks savedTasks = tasksRepository.save(tasks);

        return new TasksDTO(
                savedTasks.getId(),
                savedTasks.getProjects().getId(),
                savedTasks.getClient().getId(),
                savedTasks.getProjects().getName(),
                savedTasks.getEmployee().getId(),
                savedTasks.getEmployee().getFirstName() + " " + savedTasks.getEmployee().getLastName(),
                savedTasks.getTaskDate(),
                savedTasks.getDescription(),
                savedTasks.getDueDate(),
                savedTasks.getTitle(),
                savedTasks.getStatus(),
                savedTasks.getPriority(),
                savedTasks.getBusiness().getId()
        );
    }

    public TasksDTO updateTasks(TasksDTO dto, Long businessId) {
        Tasks existingTask = tasksRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No task found!"));

        if (!existingTask.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        existingTask.setTitle(dto.getTaskName());
        existingTask.setStatus(dto.getStatus());
        existingTask.setPriority(dto.getPriority());
        existingTask.setDueDate(dto.getDueDate());
        existingTask.setDescription(dto.getDescription());

        Tasks updateTasks = tasksRepository.save(existingTask);

        return new TasksDTO(
                updateTasks.getId(),
                updateTasks.getProjects().getId(),
                updateTasks.getClient().getId(),
                updateTasks.getProjects().getName(),
                updateTasks.getEmployee().getId(),
                updateTasks.getEmployee().getFirstName() + " " + updateTasks.getEmployee().getLastName(),
                updateTasks.getTaskDate(),
                updateTasks.getDescription(),
                updateTasks.getDueDate(),
                updateTasks.getTitle(),
                updateTasks.getStatus(),
                updateTasks.getPriority(),
                updateTasks.getBusiness().getId()
        );
    }

    public List<TasksDTO> getAllTasks(Long businessId) {
        return tasksRepository.findByBusinessId(businessId)
                .stream()
                .map(tasks -> new TasksDTO(
                        tasks.getId(),
                        tasks.getProjects().getId(),
                        tasks.getClient().getId(),
                        tasks.getProjects().getName(),
                        tasks.getEmployee().getId(),
                        tasks.getEmployee().getFirstName() + " " + tasks.getEmployee().getLastName(),
                        tasks.getTaskDate(),
                        tasks.getDescription(),
                        tasks.getDueDate(),
                        tasks.getTitle(),
                        tasks.getStatus(),
                        tasks.getPriority(),
                        tasks.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteTask(Long taskId, Long businessId) {
        Tasks existingTask = tasksRepository
                .findById(taskId)
                .orElseThrow(() -> new RuntimeException("No task found!"));

        if (!existingTask.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        tasksRepository.delete(existingTask);
    }
}