package com.example.demo.service;

import com.example.demo.dto.BusinessDTO;
import com.example.demo.models.Attendance;
import com.example.demo.models.Business;
import com.example.demo.repository.BusinessRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BusinessService {

    private final BusinessRepository businessRepository;

    public BusinessDTO createBusiness(BusinessDTO dto) {
        Business business = new Business();

        business.setName(dto.getName());
        business.setEmail(dto.getEmail());
        business.setCreatedAt(LocalDateTime.now());
        business.setUpdatedAt(LocalDateTime.now());
        business.setPhone(dto.getPhone());
        business.setCountry(dto.getCountry());
        business.setCity(dto.getCity());
        business.setStatus(dto.getStatus());

        Business savedBusiness = businessRepository.save(business);

        return new BusinessDTO(
                savedBusiness.getId(),
                savedBusiness.getName(),
                savedBusiness.getEmail(),
                savedBusiness.getCreatedAt(),
                savedBusiness.getUpdatedAt(),
                savedBusiness.getPhone(),
                savedBusiness.getCountry(),
                savedBusiness.getCity(),
                savedBusiness.getStatus()
        );
    }

    public BusinessDTO updateBusiness(BusinessDTO dto) {
        Business existingBusiness = businessRepository
                .findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("No business found!"));

        existingBusiness.setName(dto.getName());
        existingBusiness.setEmail(dto.getEmail());
        existingBusiness.setUpdatedAt(LocalDateTime.now());
        existingBusiness.setPhone(dto.getPhone());
        existingBusiness.setCountry(dto.getCountry());
        existingBusiness.setCity(dto.getCity());
        existingBusiness.setStatus(dto.getStatus());

        Business updateBusiness = businessRepository.save(existingBusiness);

        return new BusinessDTO(
                updateBusiness.getId(),
                updateBusiness.getName(),
                updateBusiness.getEmail(),
                updateBusiness.getCreatedAt(),
                updateBusiness.getUpdatedAt(),
                updateBusiness.getPhone(),
                updateBusiness.getCountry(),
                updateBusiness.getCity(),
                updateBusiness.getStatus()
        );
    }

    public List<BusinessDTO> getAllBusinesses() {
        return businessRepository.findAll()
                .stream()
                .map(
                        business -> new BusinessDTO(
                                business.getId(),
                                business.getName(),
                                business.getEmail(),
                                business.getCreatedAt(),
                                business.getUpdatedAt(),
                                business.getPhone(),
                                business.getCountry(),
                                business.getCity(),
                                business.getStatus()
                        )
                )
                .collect(Collectors.toList());
    }

    public BusinessDTO getBusinessById(Long businessId) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));

        return new BusinessDTO(
                business.getId(),
                business.getName(),
                business.getEmail(),
                business.getCreatedAt(),
                business.getUpdatedAt(),
                business.getPhone(),
                business.getCountry(),
                business.getCity(),
                business.getStatus()
        );
    }

    public void deleteBusiness(Long businessId) {
        Business existingBusiness = businessRepository
                .findById(businessId)
                .orElseThrow(() -> new RuntimeException("No business found!"));

        businessRepository.delete(existingBusiness);
    }
}
