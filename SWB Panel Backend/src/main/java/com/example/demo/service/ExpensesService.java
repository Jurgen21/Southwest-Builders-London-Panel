package com.example.demo.service;

import com.example.demo.dto.ExpensesDTO;
import com.example.demo.models.Business;
import com.example.demo.models.Expenses;
import com.example.demo.models.Projects;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.ExpensesRepository;
import com.example.demo.repository.ProjectsRepository;
import lombok.RequiredArgsConstructor;
import org.apache.tika.Tika;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpensesService {

    private final ExpensesRepository expensesRepository;
    private final ProjectsRepository projectsRepository;
    private final BusinessRepository businessRepository;

    private final String uploadDir = "expenses/";

    private String storeFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please upload a file");
        }

        List<String> allowedTypes = List.of(
                "image/png", "image/jpeg", "image/gif", "image/bmp", "image/webp", "image/svg+xml",
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "application/vnd.ms-excel",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "application/vnd.ms-powerpoint",
                "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                "text/plain",
                "text/csv",
                "audio/mpeg", "audio/wav", "audio/ogg",
                "video/mp4", "video/quicktime", "video/x-msvideo", "video/x-ms-wmv",
                "application/zip", "application/x-rar-compressed", "application/x-7z-compressed",
                "application/gzip", "application/x-tar"
        );

        try {
            Tika tika = new Tika();
            String detectedType = tika.detect(file.getBytes());

            if (!allowedTypes.contains(detectedType)) {
                throw new RuntimeException("Invalid file type");
            }

            String originalName = Paths.get(file.getOriginalFilename())
                    .getFileName()
                    .toString();

            String fileName = UUID.randomUUID() + "_" + originalName;
            Path path = Paths.get(uploadDir + fileName);
            Files.createDirectories(path.getParent());
            Files.write(path, file.getBytes());

            return path.toString();

        } catch (IOException e) {
            throw new RuntimeException("Failed to store file");
        }
    }

    public ExpensesDTO createFile(MultipartFile file, ExpensesDTO dto, Long businessId) {
        Projects project = projectsRepository
                .findById(dto.getProjectId())
                .orElseThrow(() -> new RuntimeException("No project found"));

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found"));

        String receiptPath = storeFile(file);

        Expenses expenses = new Expenses();
        expenses.setProjects(project);
        expenses.setBusiness(business);
        expenses.setDueDate(dto.getDueDate());
        expenses.setTitle(dto.getTitle());
        expenses.setAmount(dto.getAmount());
        expenses.setCategory(dto.getCategory());
        expenses.setReceiptPath(receiptPath);

        Expenses saved = expensesRepository.save(expenses);

        return new ExpensesDTO(
                saved.getId(),
                saved.getProjects().getId(),
                saved.getProjects().getName(),
                saved.getTitle(),
                saved.getCategory(),
                saved.getAmount(),
                saved.getDueDate(),
                saved.getReceiptPath(),
                saved.getBusiness().getId()
        );
    }

    public ExpensesDTO updateFile(MultipartFile file, ExpensesDTO dto, Long businessId) {
        Expenses existingExpenses = expensesRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No expense found!"));

        if (!existingExpenses.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        if (!existingExpenses.getProjects().getId().equals(dto.getProjectId())) {
            throw new RuntimeException("Unauthorized project change!");
        }

        String receiptPath = existingExpenses.getReceiptPath();

        if (file != null && !file.isEmpty()) {
            try {
                Files.deleteIfExists(Paths.get(existingExpenses.getReceiptPath()));
            } catch (IOException e) {
                throw new RuntimeException("Failed to delete old receipt");
            }
            receiptPath = storeFile(file);
        }

        existingExpenses.setDueDate(dto.getDueDate());
        existingExpenses.setTitle(dto.getTitle());
        existingExpenses.setAmount(dto.getAmount());
        existingExpenses.setCategory(dto.getCategory());
        existingExpenses.setReceiptPath(receiptPath);

        Expenses updateExpenses = expensesRepository.save(existingExpenses);

        return new ExpensesDTO(
                updateExpenses.getId(),
                updateExpenses.getProjects().getId(),
                updateExpenses.getProjects().getName(),
                updateExpenses.getTitle(),
                updateExpenses.getCategory(),
                updateExpenses.getAmount(),
                updateExpenses.getDueDate(),
                updateExpenses.getReceiptPath(),
                updateExpenses.getBusiness().getId()
        );
    }

    public List<ExpensesDTO> getAllExpenses(Long businessId) {
        return expensesRepository.findByBusinessId(businessId)
                .stream()
                .map(expenses -> new ExpensesDTO(
                        expenses.getId(),
                        expenses.getProjects().getId(),
                        expenses.getProjects().getName(),
                        expenses.getTitle(),
                        expenses.getCategory(),
                        expenses.getAmount(),
                        expenses.getDueDate(),
                        expenses.getReceiptPath(),
                        expenses.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteExpenses(Long expenseId, Long businessId) {
        Expenses existingExpenses = expensesRepository
                .findById(expenseId)
                .orElseThrow(() -> new RuntimeException("No expense found!"));

        if (!existingExpenses.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        try {
            Files.deleteIfExists(Paths.get(existingExpenses.getReceiptPath()));
        } catch (IOException e) {
            throw new RuntimeException("Failed to delete receipt from disk");
        }

        expensesRepository.delete(existingExpenses);
    }
}