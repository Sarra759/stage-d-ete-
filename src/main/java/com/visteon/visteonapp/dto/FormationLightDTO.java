package com.visteon.visteonapp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor // ✅ Ajoute ça
public class FormationLightDTO {
    private Long id;
    private String title;
    private String imageBase64;
    private LocalDate createdAt;
    Long createdById; // 👈 nouveau
    boolean published;

}