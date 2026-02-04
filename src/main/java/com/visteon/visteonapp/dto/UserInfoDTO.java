package com.visteon.visteonapp.dto;


import com.visteon.visteonapp.entities.UserRole;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;

@Data
@Builder
public class UserInfoDTO {
    private Long id;
    private String name;
    private String email;
    private UserRole role;
    private boolean active;
    private LocalDateTime lastSeen;
    private String imageBase64;
    private String plainPassword;  // ✅ Ajouter
    private Set<String> departments;
    private Set<String> categories;
    private Set<String> lignes;
}
