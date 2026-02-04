package com.visteon.visteonapp.dto;

import lombok.Data;

import java.util.List;

@Data
public class FormationFullDTO {
    private String formationTitle;
    private List<SectionWithCoursesDTO> sections;
}
