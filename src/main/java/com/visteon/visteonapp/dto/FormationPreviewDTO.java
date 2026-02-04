package com.visteon.visteonapp.dto;

import com.visteon.visteonapp.entities.UserRole;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Set;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FormationPreviewDTO {
    private Long id;
    private String title;
    private String description;
    private String departmentName;
    private String categoryName;
    private List<String> lineNames;
    private String formateurName;
    private Set<UserRole> visibleTo; // 👈 nouveau champ

}
