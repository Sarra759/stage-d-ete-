package com.visteon.visteonapp.dto;

import lombok.Data;

import java.util.List;

@Data
public class UpdateUserRequest {
    private String name;
    private String email;
    private String password;
    private String imageBase64; // chemin ou base64 si modifié
    private List<Long> departmentIds;
    private List<Long> categoryIds;
    private List<Long> lineIds;
}