package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.MaterialStockLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaterialStockLogRepository extends JpaRepository<MaterialStockLog, Long> {
    List<MaterialStockLog> findByBusinessId(Long businessId);
}
