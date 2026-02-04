package com.visteon.visteonapp.dto;

import lombok.Data;

import java.util.List;

@Data
public class SectionWithCoursesDTO {
    private String sectionTitle;
    private List<CourseDTO> courses;
}
