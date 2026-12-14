package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.TaskAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskAttachmentRepository extends JpaRepository<TaskAttachment, Long> {
    List<TaskAttachment> findByBusinessId(Long businessId);

}
