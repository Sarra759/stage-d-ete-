package com.visteon.visteonapp.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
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
public class Quiz {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("qId")
    private Long qId;
    private String title;
    @Lob
    @Column(columnDefinition = "TEXT")
    private String description;    private String maxMarks;
    private String numberOfQuestions;
    private boolean active=false;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "formation_id", nullable = true)
    @JsonIgnoreProperties({"quizzes", "lines", "category", "createdBy", "department", "hibernateLazyInitializer", "handler"})
    private Formation formation;

    @Column(name = "is_global", nullable = false)
    private boolean global = false;
    @OneToMany(mappedBy = "quiz", fetch =FetchType.LAZY, cascade = CascadeType.ALL)
    @JsonIgnore
    private Set<Question> questions= new HashSet<>(); // questions in the quiz
    // maximum score for the quiz
}
