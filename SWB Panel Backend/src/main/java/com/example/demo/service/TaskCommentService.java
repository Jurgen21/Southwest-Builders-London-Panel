package com.example.demo.service;

import com.example.demo.dto.TaskCommentDTO;
import com.example.demo.models.Business;
import com.example.demo.models.Employee;
import com.example.demo.models.TaskComment;
import com.example.demo.models.Tasks;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.EmployeeRepository;
import com.example.demo.repository.TaskCommentRepository;
import com.example.demo.repository.TasksRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskCommentService {

    private final TaskCommentRepository taskCommentRepository;
    private final TasksRepository tasksRepository;
    private final EmployeeRepository employeeRepository;
    private final BusinessRepository businessRepository;

    public TaskCommentDTO createTaskComment(TaskCommentDTO dto, Long businessId) {
        TaskComment taskComment = new TaskComment();

        Tasks tasks = tasksRepository
                .findById(dto.getTaskId())
                .orElseThrow(() -> new RuntimeException("No task found!"));
        taskComment.setTasks(tasks);

        Employee employee = employeeRepository
                .findById(dto.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("No employee found!"));
        taskComment.setEmployee(employee);

        taskComment.setCommentText(dto.getCommentText());
        taskComment.setCreatedAt(LocalDateTime.now());
        taskComment.setUpdatedAt(LocalDateTime.now());

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));
        taskComment.setBusiness(business);

        TaskComment savedTaskComment = taskCommentRepository.save(taskComment);

        return new TaskCommentDTO(
                savedTaskComment.getId(),
                savedTaskComment.getTasks().getId(),
                savedTaskComment.getEmployee().getId(),
                savedTaskComment.getCommentText(),
                savedTaskComment.getCreatedAt(),
                savedTaskComment.getUpdatedAt(),
                savedTaskComment.getBusiness().getId()
        );
    }

    public TaskCommentDTO updateTaskComment(TaskCommentDTO dto, Long businessId) {
        TaskComment existingTaskComment = taskCommentRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No task comment found!"));

        if (!existingTaskComment.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        existingTaskComment.setCommentText(dto.getCommentText());
        existingTaskComment.setUpdatedAt(LocalDateTime.now());

        TaskComment updateTaskComment = taskCommentRepository.save(existingTaskComment);

        return new TaskCommentDTO(
                updateTaskComment.getId(),
                updateTaskComment.getTasks().getId(),
                updateTaskComment.getEmployee().getId(),
                updateTaskComment.getCommentText(),
                updateTaskComment.getCreatedAt(),
                updateTaskComment.getUpdatedAt(),
                updateTaskComment.getBusiness().getId()
        );
    }

    public List<TaskCommentDTO> getAllTaskComments(Long businessId) {
        return taskCommentRepository.findByBusinessId(businessId)
                .stream()
                .map(taskComment -> new TaskCommentDTO(
                        taskComment.getId(),
                        taskComment.getTasks().getId(),
                        taskComment.getEmployee().getId(),
                        taskComment.getCommentText(),
                        taskComment.getCreatedAt(),
                        taskComment.getUpdatedAt(),
                        taskComment.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteTaskComment(Long taskCommentId, Long businessId) {
        TaskComment existingTaskComment = taskCommentRepository
                .findById(taskCommentId)
                .orElseThrow(() -> new RuntimeException("No task comment found!"));

        if (!existingTaskComment.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        taskCommentRepository.delete(existingTaskComment);
    }
}