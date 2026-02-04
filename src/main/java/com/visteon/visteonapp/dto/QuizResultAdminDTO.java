package com.visteon.visteonapp.dto;


import java.time.LocalDateTime;

public record QuizResultAdminDTO(
        Long resultId,
        Long userId, String userName,
        String userEmail,           // ⬅️ nouveau champ
        String userRole,
        String quizMaxMarks,     // ⬅️ ICI// ⬅️ ajouté
        Long formationId, String formationTitle,
        Long quizId, String quizTitle,
        double score, int correctAnswers, int attempted,
        LocalDateTime completedAt,
        Double percent,             // 👈 ajouté
        Boolean eligibleForCertificate ,
        Boolean certificateGenerated // 👈 AJOUT ICI
// 👈 ajouté
) {}
