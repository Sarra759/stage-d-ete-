package com.visteon.visteonapp.entities;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import java.time.LocalDate;

@Entity
@Data
public class Formation {
    @Id
    @GeneratedValue
    private Long id;
    private String title;
    @Lob
    @Column(columnDefinition = "TEXT")
    private String description;  // ✅ description longue

    @Lob
    @Column(columnDefinition = "TEXT")
    private String imageBase64; // ← champ qui contiendra l'image encodée
    @ManyToOne
    private User createdBy;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    /** ▼ remplace l'enum Categorie par une relation */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    /** ▼ remplace String ligne par une relation */
    @ManyToMany
    @JoinTable(
            name = "formation_lignes",
            joinColumns = @JoinColumn(name = "formation_id"),
            inverseJoinColumns = @JoinColumn(name = "ligne_id")
    )
    private Set<Ligne> lines = new HashSet<>();
    private LocalDate createdAt = LocalDate.now();
    @ElementCollection(targetClass = UserRole.class, fetch = FetchType.EAGER)
    @Enumerated(EnumType.STRING)
    @CollectionTable(name = "formation_visible_roles", joinColumns = @JoinColumn(name = "formation_id"))
    @Column(name = "role")
    private java.util.Set<UserRole> visibleTo = new java.util.HashSet<>();
    @ManyToOne
    @JoinColumn(name = "formateur_id")
    private User formateur;

    @Column(name = "formateur_id", insertable = false, updatable = false)
    private Long formateurId;
    @Column(nullable = false)
    private boolean published = false;
    @OneToMany(mappedBy = "formation", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("formation")
    private List<Quiz> quizzes;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FormationStatus status = FormationStatus.DRAFT;
    @OneToMany(mappedBy = "formation", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("formation")
    private List<Section> sections;
    @OneToMany(mappedBy = "formation", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("formation")
    private List<FormationView> views;
}