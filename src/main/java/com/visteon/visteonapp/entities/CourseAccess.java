package com.visteon.visteonapp.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class CourseAccess {
    @Id
    @GeneratedValue
    private Long id;

    @ManyToOne
    private Course course;

    @ManyToOne
    private User user;
    private LocalDateTime plannedAccessDate;
    // CourseAccess.java
    private LocalDateTime realAccessDate; // ← NOUVEAU

}
