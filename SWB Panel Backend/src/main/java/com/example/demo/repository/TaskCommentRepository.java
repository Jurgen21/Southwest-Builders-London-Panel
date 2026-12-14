package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.TaskComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskCommentRepository extends JpaRepository<TaskComment, Long> {
    List<TaskComment> findByBusinessId(Long businessId);
}
