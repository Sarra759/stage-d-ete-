package com.visteon.visteonapp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime; // ou le type de ta colonne createdAt
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class FormationDTO {

    private Long id;
    private String title;
    private String description;
    private String imageBase64;

    private Long formateurId;
    private String status;

    private Long departmentId;
    private String departmentName;

    private Long categoryId;
    private String categoryName;

    // ✅ une seule déclaration par champ (pas de virgule à la fin)
    private List<Long> lineIds;
    private List<String> lineNames;

    private List<String> visibleTo;
    private String formateurName;
    private String createdByName;
    private String formateurImage;

    private Long createdById;

    // choisis le même type que ton entity: LocalDateTime, Instant, LocalDate…
    private LocalDate createdAt;

    private boolean published;
   // ← même type que l'entity
}
