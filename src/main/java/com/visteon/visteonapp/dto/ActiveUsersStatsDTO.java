package com.visteon.visteonapp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ActiveUsersStatsDTO {
    private long count;     // actifs sur les dernières N heures
    private double change;  // variation % vs période précédente
}