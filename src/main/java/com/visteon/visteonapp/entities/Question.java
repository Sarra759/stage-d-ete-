package com.visteon.visteonapp.entities;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long questId;
    @Column(length=5000)
    private String content;
    private String image;
    private String option1;
    private String option2;
    private String option3;
    @Column(length = 100)
    private String type; // Exemple: "multiple", "truefalse", "matching"
    private String option4;

    private String answer;

    // ✅ plusieurs réponses possibles (si allowMultiple = true)
    @ElementCollection
    @CollectionTable(name = "question_answers", joinColumns = @JoinColumn(name = "question_id"))
    @Column(name = "answer")
    private Set<String> answers = new HashSet<>();

    // ✅ pour savoir si cette question accepte plusieurs réponses
    private boolean allowMultiple = false;

    // ✅ ce que l’utilisateur a donné
    @Transient
    private String givenAnswer;   // pour single
    @Transient
    private Set<String> givenAnswers = new HashSet<>(); // pour multiple

    @ManyToOne(fetch = FetchType.EAGER)
    @JsonIgnoreProperties({"questions", "formation", "hibernateLazyInitializer", "handler"})
    private Quiz quiz;

    // ✅ Les paires de correspondance (matching)
    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JsonIgnoreProperties({"question", "hibernateLazyInitializer", "handler"})
    private Set<MatchingPair> pairs = new HashSet<>();

    // ✅ réponses données par l'utilisateur (non persistées)
    @Transient
    private Set<MatchingPair> givenPairs = new HashSet<>();
}
