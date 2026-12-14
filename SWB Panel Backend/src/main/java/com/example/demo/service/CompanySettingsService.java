package com.example.demo.service;

import com.example.demo.dto.CompanySettingsDTO;
import com.example.demo.models.Business;
import com.example.demo.models.CompanySettings;
import com.example.demo.repository.BusinessRepository;
import com.example.demo.repository.CompanySettingsRepository;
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
public class CompanySettingsService {

    private final CompanySettingsRepository companySettingsRepository;
    private final BusinessRepository businessRepository;

    private final String uploadDir = "companyLogo/";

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

    public CompanySettingsDTO uploadFile(MultipartFile file, CompanySettingsDTO dto, Long businessId) {
        Business business = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));

        if (companySettingsRepository.existsByBusinessId(businessId)) {
            throw new RuntimeException("Company settings already exist for this business!");
        }

        String logoPath = storeFile(file);

        CompanySettings companySettings = new CompanySettings();
        companySettings.setBusiness(business);
        companySettings.setBusinessName(dto.getBusinessName());
        companySettings.setEmail(dto.getEmail());
        companySettings.setAddress(dto.getAddress());
        companySettings.setNumber(dto.getNumber());
        companySettings.setRegistrationNumber(dto.getRegistrationNumber());
        companySettings.setLogoPath(logoPath);

        CompanySettings saved = companySettingsRepository.save(companySettings);

        return new CompanySettingsDTO(
                saved.getId(),
                saved.getBusinessName(),
                saved.getRegistrationNumber(),
                saved.getEmail(),
                saved.getNumber(),
                saved.getLogoPath(),
                saved.getAddress(),
                saved.getBusiness().getId()
        );
    }

    public CompanySettingsDTO updateCompanySettings(MultipartFile file, CompanySettingsDTO dto, Long businessId) {
        CompanySettings existing = companySettingsRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("Company Settings not found!"));

        if (!existing.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized update!");
        }

        String logoPath = existing.getLogoPath();

        if (file != null && !file.isEmpty()) {
            try {
                Files.deleteIfExists(Paths.get(existing.getLogoPath()));
            } catch (IOException e) {
                throw new RuntimeException("Failed to delete old logo");
            }
            logoPath = storeFile(file);
        }

        existing.setBusinessName(dto.getBusinessName());
        existing.setEmail(dto.getEmail());
        existing.setAddress(dto.getAddress());
        existing.setNumber(dto.getNumber());
        existing.setRegistrationNumber(dto.getRegistrationNumber());
        existing.setLogoPath(logoPath);

        CompanySettings updated = companySettingsRepository.save(existing);

        return new CompanySettingsDTO(
                updated.getId(),
                updated.getBusinessName(),
                updated.getRegistrationNumber(),
                updated.getEmail(),
                updated.getNumber(),
                updated.getLogoPath(),
                updated.getAddress(),
                updated.getBusiness().getId()
        );
    }

    public List<CompanySettingsDTO> getAllCompanySettings(Long businessId) {
        return companySettingsRepository.findByBusinessId(businessId)
                .stream()
                .map(cs -> new CompanySettingsDTO(
                        cs.getId(),
                        cs.getBusinessName(),
                        cs.getRegistrationNumber(),
                        cs.getEmail(),
                        cs.getNumber(),
                        cs.getLogoPath(),
                        cs.getAddress(),
                        cs.getBusiness().getId()
                ))
                .collect(Collectors.toList());
    }

    public void deleteCompanySettings(Long companySettingsId, Long businessId) {
        CompanySettings existingCompanySettings = companySettingsRepository
                .findById(companySettingsId)
                .orElseThrow(() -> new RuntimeException("No company settings found!"));

        if (!existingCompanySettings.getBusiness().getId().equals(businessId)) {
            throw new RuntimeException("Unauthorized delete!");
        }

        try {
            Files.deleteIfExists(Paths.get(existingCompanySettings.getLogoPath()));
        } catch (IOException e) {
            throw new RuntimeException("Failed to delete logo from disk");
        }

        companySettingsRepository.delete(existingCompanySettings);
    }
}