package com.visteon.visteonapp.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Course {
    @Id
    @GeneratedValue
    private Long id;
    private String type;
    // "pdf" or "video"
    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore  // ✅ sinon boucle infinie
    private java.util.List<CourseAccess> accesses = new java.util.ArrayList<>();
    @Column(nullable = false)
    private boolean visibleByFormateurOnly = false;
    @ManyToOne
    @JoinColumn(name = "section_id")
    @JsonIgnore
    private Section section;

    private String content;
}