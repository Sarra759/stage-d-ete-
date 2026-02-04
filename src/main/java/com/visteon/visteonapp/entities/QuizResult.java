package com.visteon.visteonapp.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class QuizResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private double score;
    private int correctAnswers;
    private int attempted;

    private LocalDateTime completedAt = LocalDateTime.now();

    @ManyToOne
    private User user;

    @ManyToOne
    private Quiz quiz;
    @Column(name = "certificate_generated", nullable = false)
    private Boolean certificateGenerated = false;

}
