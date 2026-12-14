package com.example.demo.service;

import com.example.demo.dto.ProjectFileDTO;
import com.example.demo.models.Business;
import com.example.demo.models.ProjectFile;
import com.example.demo.models.Projects;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.ProjectFileRepository;
import com.example.demo.repository.ProjectsRepository;
import lombok.RequiredArgsConstructor;
import org.apache.tika.Tika;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.sql.Timestamp;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Service
public class ProjectFileService {

    private final ProjectFileRepository projectFileRepository;
    private final ProjectsRepository projectsRepository;
    private final BusinessRepository businessRepository;

    private final String uploadDir = "projectUploads/";

    private String storeFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please upload a file!");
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

    public ProjectFileDTO saveFile(MultipartFile file, Long projectId, Long businessId) {
        Projects project = projectsRepository
                .findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("Business not found"));

        ProjectFile projectFile = new ProjectFile();
        projectFile.setProject(project);
        projectFile.setBusiness(business);
        projectFile.setFilepath(storeFile(file));
        projectFile.setFiletype(file.getContentType());
        projectFile.setUploadedAt(new Timestamp(System.currentTimeMillis()));

        ProjectFile saved = projectFileRepository.save(projectFile);

        return new ProjectFileDTO(
                saved.getId(),
                saved.getProject().getId(),
                saved.getFilepath(),
                saved.getFiletype(),
                saved.getUploadedAt(),
                saved.getBusiness().getId()
        );
    }

    public ProjectFileDTO updateFile(MultipartFile file, Long fileId, Long businessId) {
        ProjectFile existing = projectFileRepository
                .findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!existing.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        String filePath = existing.getFilepath();
        String fileType = existing.getFiletype();

        if (file != null && !file.isEmpty()) {
            try {
                Files.deleteIfExists(Paths.get(existing.getFilepath()));
            } catch (IOException e) {
                throw new RuntimeException("Failed to delete old project file");
            }
            filePath = storeFile(file);
            fileType = file.getContentType();
        }

        existing.setFilepath(filePath);
        existing.setFiletype(fileType);

        ProjectFile updated = projectFileRepository.save(existing);

        return new ProjectFileDTO(
                updated.getId(),
                updated.getProject().getId(),
                updated.getFilepath(),
                updated.getFiletype(),
                updated.getUploadedAt(),
                updated.getBusiness().getId()
        );
    }

    public List<ProjectFileDTO> getAllFiles(Long businessId) {
        return projectFileRepository.findByBusinessId(businessId)
                .stream()
                .map(file -> new ProjectFileDTO(
                        file.getId(),
                        file.getProject().getId(),
                        file.getFilepath(),
                        file.getFiletype(),
                        file.getUploadedAt(),
                        file.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteProjectFile(Long fileId, Long businessId) {
        ProjectFile existingFile = projectFileRepository
                .findById(fileId)
                .orElseThrow(() -> new RuntimeException("No project file found!"));

        if (!existingFile.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        try {
            Files.deleteIfExists(Paths.get(existingFile.getFilepath()));
        } catch (IOException e) {
            throw new RuntimeException("Failed to delete project file from disk");
        }

        projectFileRepository.delete(existingFile);
    }
}