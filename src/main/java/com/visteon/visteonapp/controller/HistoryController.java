package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.entities.ActionHistory;
import com.visteon.visteonapp.repositories.ActionHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/history")
@RequiredArgsConstructor
@CrossOrigin
public class HistoryController {
    private final ActionHistoryRepository historyRepository;

    @GetMapping
    public List<ActionHistory> getAll() {
        return historyRepository.findAll();
    }

    @GetMapping("/user/{userId}")
    public List<ActionHistory> getByUser(@PathVariable Long userId) {
        return historyRepository.findByUserId(userId);
    }

}
