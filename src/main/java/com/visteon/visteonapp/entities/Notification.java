package com.visteon.visteonapp.entities;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String message;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(name = "is_read", nullable = false)
    private boolean read;

    @ManyToOne
    @JoinColumn(name = "recipient_id", nullable = false)
    private User recipient;

    @Column(length = 100)
    private String senderName;

    @Column(columnDefinition = "TEXT")
    private String senderImageBase64;

    private Long targetFormationId;
    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private ReviewStatus status = ReviewStatus.OPEN;

    @Column(length = 120)               private String resolvedByName;
    @Column(columnDefinition = "TEXT")  private String resolvedReason;
    @Column(length = 255)               private String targetFormationTitle;
    // 🔹 Identifiant d’un résultat de quiz (si applicable)
    private Long targetResultId;
    private Long targetQuizId;    // 👈 ajoute ça

}
