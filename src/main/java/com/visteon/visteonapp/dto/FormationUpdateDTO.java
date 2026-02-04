package com.visteon.visteonapp.dto;

import java.util.List;

public class FormationUpdateDTO {

    private String title;
    private String description;
    private Long departmentId;
    private Long categoryId;
    private Long formateurId;
    private List<Long> lineIds;
    private List<String> visibleTo;
    private String imageBase64;

    // 🔹 Nouveaux champs pour gestion du statut/publication
    private Boolean published;   // true / false

    // 🔹 Constructeur vide (requis pour la désérialisation JSON)
    public FormationUpdateDTO() {
    }

    // 🔹 Constructeur complet (facultatif)
    public FormationUpdateDTO(String title, String description, Long departmentId, Long categoryId,
                              Long formateurId, List<Long> lineIds, List<String> visibleTo, String imageBase64,
                              Boolean published) {
        this.title = title;
        this.description = description;
        this.departmentId = departmentId;
        this.categoryId = categoryId;
        this.formateurId = formateurId;
        this.lineIds = lineIds;
        this.visibleTo = visibleTo;
        this.imageBase64 = imageBase64;
        this.published = published;
    }

    // 🔹 Getters & Setters

    public String getTitle() {
        return title;
    }
    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }
    public void setDescription(String description) {
        this.description = description;
    }

    public Long getDepartmentId() {
        return departmentId;
    }
    public void setDepartmentId(Long departmentId) {
        this.departmentId = departmentId;
    }

    public Long getCategoryId() {
        return categoryId;
    }
    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public Long getFormateurId() {
        return formateurId;
    }
    public void setFormateurId(Long formateurId) {
        this.formateurId = formateurId;
    }

    public List<Long> getLineIds() {
        return lineIds;
    }
    public void setLineIds(List<Long> lineIds) {
        this.lineIds = lineIds;
    }

    public List<String> getVisibleTo() {
        return visibleTo;
    }
    public void setVisibleTo(List<String> visibleTo) {
        this.visibleTo = visibleTo;
    }

    public String getImageBase64() {
        return imageBase64;
    }
    public void setImageBase64(String imageBase64) {
        this.imageBase64 = imageBase64;
    }

    public Boolean getPublished() {
        return published;
    }
    public void setPublished(Boolean published) {
        this.published = published;
    }


}
