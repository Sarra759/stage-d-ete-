package com.visteon.visteonapp.dto;


import com.visteon.visteonapp.entities.Course;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class CourseDTO {
    private Long id;
    private String content;
    private String type;
    private boolean visibleByFormateurOnly; // ✅ AJOUTÉ
    private Long sectionId;


    public CourseDTO(Course course) {
        this.id = course.getId();
        this.content = course.getContent(); // ✅ AJOUT OBLIGATOIRE
        this.type = course.getType();
        this.visibleByFormateurOnly = course.isVisibleByFormateurOnly(); // ✅ AJOUTÉ
        this.sectionId = course.getSection() != null ? course.getSection().getId() : null;

    }
}