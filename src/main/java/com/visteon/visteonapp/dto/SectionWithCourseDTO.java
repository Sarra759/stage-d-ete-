package com.visteon.visteonapp.dto;


import lombok.Data;

@Data
public class SectionWithCourseDTO {
    private String sectionTitle;
    private String courseContent;
    private String courseType;
    private Long formationId;
}
