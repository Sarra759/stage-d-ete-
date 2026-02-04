package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.ActionHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActionHistoryRepository extends JpaRepository<ActionHistory, Long> {
    List<ActionHistory> findByUserId(Long userId);
}