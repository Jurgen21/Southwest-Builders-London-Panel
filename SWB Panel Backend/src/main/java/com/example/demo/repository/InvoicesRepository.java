package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.Invoices;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvoicesRepository extends JpaRepository<Invoices, Long> {
    List<Invoices> findByBusinessId(Long businessId);
}
