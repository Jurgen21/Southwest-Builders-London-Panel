package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.CompanySettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompanySettingsRepository extends JpaRepository<CompanySettings, Long> {
    List<CompanySettings> findByBusinessId(Long businessId);
    boolean existsByBusinessId(Long businessId);
}
