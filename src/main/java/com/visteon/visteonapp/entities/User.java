package com.visteon.visteonapp.entities;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;

import javax.sound.sampled.Line;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder

@Table(name = "users") // au lieu de "user"
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String email;
    private String password;
    @Enumerated(EnumType.STRING)
    UserRole role;
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "users_departments",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "department_id"),
            uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "department_id"})
    )
    private Set<Department> departments = new HashSet<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "users_categories",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "category_id"),
            uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "category_id"})
    )
    private Set<Category> categories = new HashSet<>();
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "users_lines",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "line_id"),
            uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "line_id"})
    )
    private Set<Ligne> lines = new HashSet<>();

    @Lob
    @Column(columnDefinition = "NVARCHAR(MAX)")
    private String imageBase64;
    @Column(name = "is_active")
    private boolean active = true;

    @Column(name = "last_seen")
    private LocalDateTime lastSeen;
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    @Builder.Default
    private List<Token> tokens = new ArrayList<>();
}