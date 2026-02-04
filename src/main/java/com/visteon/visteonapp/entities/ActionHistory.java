package com.visteon.visteonapp.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "action_history")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ActionHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;
    private String userName;
    private String role;
    private String actionType;   // CREATE, UPDATE, DELETE, QUIZ_ATTEMPT, APPROVE, REJECT
    private String description;  // "Formation X créée", "Quiz Y tenté avec score 80%"
    private LocalDateTime actionDate = LocalDateTime.now();
    private String targetName;
    private Long targetId;       // ID de l’objet concerné (formationId, quizId…)
    private String targetType;   // "Formation", "Quiz"
}
