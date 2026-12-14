package com.example.demo.repository;

import com.example.demo.models.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByBusinessId(Long businessId);

    List<Attendance> findByBusinessIdAndDate(Long businessId, LocalDate date);
}
