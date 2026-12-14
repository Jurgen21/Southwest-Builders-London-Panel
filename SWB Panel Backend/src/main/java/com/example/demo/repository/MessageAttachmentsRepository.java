package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.MessageAttachments;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageAttachmentsRepository extends JpaRepository<MessageAttachments, Long> {
    List<MessageAttachments> findByBusinessId(Long businessId);
}
