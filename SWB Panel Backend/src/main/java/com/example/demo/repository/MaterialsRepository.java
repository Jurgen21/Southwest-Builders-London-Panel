package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.Materials;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaterialsRepository extends JpaRepository<Materials, Long> {
    List<Materials> findByBusinessId(Long businessId);
}
