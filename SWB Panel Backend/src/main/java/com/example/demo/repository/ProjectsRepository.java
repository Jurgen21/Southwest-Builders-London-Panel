package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.Projects;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectsRepository extends JpaRepository<Projects, Long> {
    List<Projects> findByBusinessId(Long businessId);
}
