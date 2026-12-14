package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.Clients;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClientsRepository extends JpaRepository<Clients, Long> {
    List<Clients> findByBusinessId(Long businessId);
}
