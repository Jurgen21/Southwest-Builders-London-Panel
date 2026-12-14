package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.ProjectMaterials;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectMaterialsRepository extends JpaRepository<ProjectMaterials, Long> {
    List<ProjectMaterials> findByBusinessId(Long businessId);
}
