package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.ProjectFile;
import com.example.demo.models.Projects;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectFileRepository extends JpaRepository<ProjectFile, Long> {
    List<ProjectFile> findByBusinessId(Long businessId);
}
