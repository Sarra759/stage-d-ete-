package com.visteon.visteonapp.services;

import com.visteon.visteonapp.entities.ActionHistory;
import com.visteon.visteonapp.entities.User;
import com.visteon.visteonapp.repositories.ActionHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ActionHistoryService {
    private final ActionHistoryRepository historyRepository;

    public void logAction(User user, String actionType, String description,
                          Long targetId, String targetType,String targetName) {
        ActionHistory log = new ActionHistory();
        log.setUserId(user.getId());
        log.setUserName(user.getName());
        log.setRole(user.getRole().name());
        log.setActionType(actionType);
        log.setDescription(description);

        log.setTargetId(targetId);
        log.setTargetType(targetType);
        log.setTargetName(targetName); // 👈 ajouté

        log.setActionDate(LocalDateTime.now());

        historyRepository.save(log);
    }
}