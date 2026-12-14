package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.ProjectNotes;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectNotesRepository extends JpaRepository<ProjectNotes, Long> {
    List<ProjectNotes> findByBusinessId(Long businessId);
}
