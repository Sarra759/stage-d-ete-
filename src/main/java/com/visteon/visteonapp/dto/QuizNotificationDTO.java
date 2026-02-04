package com.visteon.visteonapp.dto;

import lombok.Data;

@Data
public class QuizNotificationDTO {
    private String studentName;
    private Long quizId;
    private String quizTitle;
    private String sectionTitle;
    private String formationTitle;
    private double score;
    private double maxScore;
}
