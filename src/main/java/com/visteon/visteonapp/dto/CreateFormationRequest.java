package com.visteon.visteonapp.dto;

import com.visteon.visteonapp.entities.UserRole;

import java.util.List;
import java.util.Set;

public record CreateFormationRequest(
        String title,
        String description,
        Long departmentId,
        Long categoryId,
        List<Long> lineIds,          // 👈 plusieurs lignes
        Set<UserRole> visibleTo,
        Long formateurId,
        String imageBase64,
        boolean publishNow

) {}
