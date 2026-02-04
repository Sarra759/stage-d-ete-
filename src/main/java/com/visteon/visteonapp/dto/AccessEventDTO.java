package com.visteon.visteonapp.dto;

import java.time.LocalDateTime;

public class AccessEventDTO {
    private String userName;
    private String courseTitle;
    private LocalDateTime accessDate;

    public AccessEventDTO(String userName, String courseTitle, LocalDateTime accessDate) {
        this.userName = userName;
        this.courseTitle = courseTitle;
        this.accessDate = accessDate;
    }
}