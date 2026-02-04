package com.visteon.visteonapp.dto;


import lombok.Data;

@Data
public class CourseCreateDTO {
    private String content;
    private String type;
    private Long sectionId;
}
