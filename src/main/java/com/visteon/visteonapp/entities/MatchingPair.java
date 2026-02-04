package com.visteon.visteonapp.entities;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class MatchingPair {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String leftValue;   // ex: "France"
    private String rightValue;  // ex: "Paris"

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id")
    @JsonIgnoreProperties({"pairs", "hibernateLazyInitializer", "handler"}) // ✅ évite boucle infinie
    private Question question;


    // ✅ ajouté : réponse de l'utilisateur, non persistée
    @Transient
    private String userAnswer;
}
