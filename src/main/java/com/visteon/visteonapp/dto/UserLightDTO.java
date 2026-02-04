package com.visteon.visteonapp.dto;


import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class UserLightDTO {
    private Long id;
    private String name;
    private String email;
    private String role; // juste pour l'affichage
}
