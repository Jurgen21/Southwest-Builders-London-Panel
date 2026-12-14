package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.Tasks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TasksRepository extends JpaRepository<Tasks, Long> {
    List<Tasks> findByBusinessId(Long businessId);
}
