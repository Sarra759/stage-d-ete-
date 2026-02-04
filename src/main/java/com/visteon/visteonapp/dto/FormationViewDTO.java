package com.visteon.visteonapp.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FormationViewDTO {
    private String userName;
    private String userEmail;
    private LocalDateTime viewedAt;
}
