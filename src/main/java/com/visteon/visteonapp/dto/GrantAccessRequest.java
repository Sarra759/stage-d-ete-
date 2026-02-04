package com.visteon.visteonapp.dto;

import lombok.Data;

import java.time.LocalDateTime;
@Data

public class GrantAccessRequest {
    private Long courseId;
    private Long userId;
    private LocalDateTime plannedDate;

    // Getters & setters
}
