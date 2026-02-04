package com.visteon.visteonapp.entities;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    // Many Categories -> One Department
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "department_id", nullable = false)
    @JsonBackReference  // Ajouté ici pour empêcher la sérialisation du department lors de la sérialisation Category
    private Department department;
    @OneToMany(
            mappedBy = "category",
            cascade = CascadeType.ALL,     // persister/supprimer via Category
            orphanRemoval = true
    )
    @JsonManagedReference("cat-lines") // optionnel: pour éviter les boucles JSON
    private List<Ligne> lines = new ArrayList<>();
}
