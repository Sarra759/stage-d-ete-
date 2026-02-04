package com.visteon.visteonapp.repositories;


import com.visteon.visteonapp.entities.Notification;
import com.visteon.visteonapp.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipient(User recipient);
    List<Notification> findByRecipientIdOrderByTimestampDesc(Long userId);
    long countByRecipientIdAndReadFalse(Long userId);
    void deleteByTargetFormationId(Long targetFormationId);
    List<Notification> findByTargetFormationId(Long targetFormationId); // 👈
    long deleteByIdAndRecipientId(Long id, Long recipientId);
    long deleteAllByRecipientIdAndReadTrue(Long recipientId);

}
