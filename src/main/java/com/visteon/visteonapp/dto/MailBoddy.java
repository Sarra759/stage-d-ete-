package com.visteon.visteonapp.dto;

import lombok.Builder;

@Builder
public record MailBoddy(String to ,String subject ,String text) {
}
