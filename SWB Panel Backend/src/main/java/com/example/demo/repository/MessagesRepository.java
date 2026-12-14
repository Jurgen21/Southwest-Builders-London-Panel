package com.example.demo.repository;

import com.example.demo.models.Attendance;
import com.example.demo.models.Messages;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessagesRepository extends JpaRepository<Messages, Long> {
    List<Messages> findByBusinessId(Long businessId);

    @Query("""
    SELECT m FROM Messages m
    WHERE m.business.id = :businessId
      AND m.projects.id = :projectId
      AND ((m.sender.id = :userA AND m.receiver.id = :userB)
        OR (m.sender.id = :userB AND m.receiver.id = :userA))
    ORDER BY m.sentAt ASC
""")
    List<Messages> findConversation(@Param("businessId") Long businessId,
                                    @Param("projectId") Long projectId,
                                    @Param("userA") Long userA,
                                    @Param("userB") Long userB);
}
