package com.visteon.visteonapp.entities;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.generator.internal.GeneratedGeneration;

import java.util.ArrayList;
import java.util.List;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class Department {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @OneToMany(
            mappedBy = "department",
            cascade = CascadeType.ALL,        // persiste/supprime les catégories avec le dept (à ajuster selon ton besoin)
            orphanRemoval = true              // supprime la catégorie si retirée de la liste
    )
    @JsonManagedReference  // Ajouté ici pour sérialiser categories sans boucle infinie
    private List<Category> categories = new ArrayList<>();

}
