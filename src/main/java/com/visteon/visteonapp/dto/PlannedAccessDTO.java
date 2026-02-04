package com.visteon.visteonapp.dto;

import java.time.LocalDateTime;

public class PlannedAccessDTO {
    private String userName;
    private LocalDateTime accessDate;
    private String imageBase64;
    private String formationTitle; // 🔴 Ajouté

    // ✅ Constructeur complet
    public PlannedAccessDTO(String userName, LocalDateTime accessDate, String imageBase64, String formationTitle) {
        this.userName = userName;
        this.accessDate = accessDate;
        this.imageBase64 = imageBase64;
        this.formationTitle = formationTitle;
    }

    // ✅ Getters
    public String getUserName() {
        return userName;
    }


    public LocalDateTime getAccessDate() {
        return accessDate;
    }

    public String getImageBase64() {
        return imageBase64;
    }

    public String getFormationTitle() {
        return formationTitle;
    }
}
