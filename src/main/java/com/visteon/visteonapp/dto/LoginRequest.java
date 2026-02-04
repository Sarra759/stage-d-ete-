package com.visteon.visteonapp.dto;

import com.visteon.visteonapp.entities.UserRole;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {
    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;
    private UserRole role;
// ✅ Ajout du rôle pour les logs et validations

}