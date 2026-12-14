package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.MaterialPurchases;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaterialPurchaseRepository extends JpaRepository<MaterialPurchases, Long> {
    List<MaterialPurchases> findByBusinessId(Long businessId);

}
