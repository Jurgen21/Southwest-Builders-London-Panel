package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.ProjectTeam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectTeamRepository extends JpaRepository<ProjectTeam, Long> {
    List<ProjectTeam> findByBusinessId(Long businessId);
}
