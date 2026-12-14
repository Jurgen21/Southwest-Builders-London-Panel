package com.example.demo.repository;

import com.example.demo.models.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByEmployeeId(Long employeeId);

    boolean existsByEmail(String email);

    boolean existsByBusinessId(Long businessId);

    List<User> findByBusinessId(Long businessId);

    long countByLastLoginAtAfter(LocalDateTime time);

    Optional<User> findFirstByBusinessIdAndUserRole(Long businessId, User.UserRole role);
}
