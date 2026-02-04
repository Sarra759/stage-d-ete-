package com.visteon.visteonapp.dto;


import lombok.Data;

import java.util.List;

@Data
public class CreateOperatorRequest {
    private String name;
    private String email;
    private String password;
    private List<Long> departmentIds;
    private List<Long> categoryIds;
    private List<Long> lineIds;
    private String imageBase64;
}