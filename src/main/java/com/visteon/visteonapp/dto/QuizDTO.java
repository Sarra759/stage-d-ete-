package com.visteon.visteonapp.dto;

import lombok.Data;

@Data
public class QuizDTO {
    private Long qId;
    private String title;
    private String description;
    private String maxMarks;
    private String numberOfQuestions;
    private boolean active;

    // fields à ajouter
    private Boolean global;       // pour savoir si c’est un quiz formation
    private FormationLightDTO formation;
    private boolean attempted;

}

