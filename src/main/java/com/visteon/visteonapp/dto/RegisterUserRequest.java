package com.visteon.visteonapp.dto;

// src/main/java/com/visteon/visteonapp/dto/RegisterUserRequest.java

import java.util.List;

public class RegisterUserRequest {
    private String name;
    private String email;
    private String password;
    private String role;
    private List<Long> departmentIds;
    private List<Long> categoryIds;
    private List<Long> lineIds;
    private String imageBase64;

    // Getters et setters
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public List<Long> getDepartmentIds() { return departmentIds; }
    public void setDepartmentIds(List<Long> departmentIds) { this.departmentIds = departmentIds; }

    public List<Long> getCategoryIds() { return categoryIds; }
    public void setCategoryIds(List<Long> categoryIds) { this.categoryIds = categoryIds; }

    public List<Long> getLineIds() { return lineIds; }
    public void setLineIds(List<Long> lineIds) { this.lineIds = lineIds; }

    public String getImageBase64() { return imageBase64; }
    public void setImageBase64(String imageBase64) { this.imageBase64 = imageBase64; }
}
