package com.visteon.visteonapp.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LoginResponse {
    private Long id;
    private String name;        // 👈 ajouté
    private String email;
    private String role;
    private String token;       // 👈 ajouté
    private String imageBase64; // 👈 ajouté
    private String message;
}