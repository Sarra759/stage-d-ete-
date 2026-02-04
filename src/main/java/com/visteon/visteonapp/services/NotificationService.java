package com.visteon.visteonapp.services;


import com.visteon.visteonapp.entities.*;
import com.visteon.visteonapp.repositories.NotificationRepository;
import com.visteon.visteonapp.repositories.QuizResultRepository;
import com.visteon.visteonapp.repositories.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private static final org.slf4j.Logger log =
            org.slf4j.LoggerFactory.getLogger(NotificationService.class);
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final QuizResultRepository quizResultRepository;
    @Transactional
    public int notifyAdmins(String message, User sender,
                            Long targetFormationId, String targetFormationTitle) {

        // ⚠️ utilise le repo typé (évite le stream sur tous les users)
        List<User> admins = userRepository.findByRole(UserRole.ADMIN);
        log.info("[notifyAdmins] admins.size={}", admins.size());

        int created = 0;
        for (User admin : admins) {
            Notification n = Notification.builder()
                    .message(message)
                    .timestamp(LocalDateTime.now())
                    .read(false)
                    .recipient(admin)
                    .senderName(sender != null ? sender.getName() : null)
                    .senderImageBase64(sender != null ? sender.getImageBase64() : null)
                    .targetFormationId(targetFormationId)
                    .targetFormationTitle(targetFormationTitle)
                    .status(ReviewStatus.OPEN)
                    .build();

            Notification saved = notificationRepository.save(n);
            log.info("[notifyAdmins] NOTIF SAVED id={} for adminId={}", saved.getId(), admin.getId());
            created++;
        }

        notificationRepository.flush(); // force l'INSERT tout de suite
        log.info("[notifyAdmins] created={}", created);
        return created;
    }


    // Conserve tes autres méthodes (getNotificationsForUser, markAsRead, etc.)

    @Transactional
    public void resolveOne(Long notifId, ReviewStatus status,
                           String actorName, String reason, String title) {
        notificationRepository.findById(notifId).ifPresent(n -> {
            n.setStatus(status);
            n.setRead(true);
            n.setResolvedByName(actorName);
            n.setResolvedReason(reason);
            if (title != null) n.setTargetFormationTitle(title);

            String suffix = (title != null ? " \"" + title + "\"" : "");
            if (status == ReviewStatus.APPROVED) {
                n.setMessage(actorName + " a approuvé la formation" + suffix + ".");
            } else {
                n.setMessage(actorName + " a refusé la formation" + suffix +
                        (reason != null && !reason.isBlank() ? " : " + reason : "."));
            }
            notificationRepository.save(n);
        });
    }
    @Transactional
    public void resolveAllForFormation(Long formationId, ReviewStatus status,
                                       String actorName, String reason, String title) {
        List<Notification> list = notificationRepository.findByTargetFormationId(formationId);
        for (Notification n : list) {
            n.setStatus(status);
            n.setRead(true);
            n.setResolvedByName(actorName);
            n.setResolvedReason(reason);
            n.setTargetFormationTitle(title);
            String suffix = (title != null ? " \"" + title + "\"" : "");
            n.setMessage(status == ReviewStatus.APPROVED
                    ? actorName + " a approuvé la formation" + suffix + "."
                    : actorName + " a refusé la formation" + suffix +
                    (reason != null && !reason.isBlank() ? " : " + reason : "."));
        }
        notificationRepository.saveAll(list);
    }
    public List<Notification> getNotificationsForUser(Long userId) {
        return notificationRepository.findByRecipientIdOrderByTimestampDesc(userId);
    }

    public void markAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    public long getUnreadCountForUser(Long userId) {
        return notificationRepository.countByRecipientIdAndReadFalse(userId);
    }
    @Transactional
    public void notifyUser(User recipient, String message) {
        if (recipient == null) return;
        Notification n = Notification.builder()
                .message(message)
                .timestamp(LocalDateTime.now())
                .read(false)
                .recipient(recipient)
                .senderName(null)
                .senderImageBase64(null)
                .status(ReviewStatus.OPEN)   // 👈 AJOUT OBLIGATOIRE

                .build();
        notificationRepository.save(n);
    }

    @Transactional
    public void notifyUsers(List<User> recipients, String message, String senderName, String senderImageBase64) {
        if (recipients == null || recipients.isEmpty()) return;
        for (User u : recipients) {
            Notification n = Notification.builder()
                    .message(message)
                    .timestamp(LocalDateTime.now())
                    .read(false)
                    .recipient(u)
                    .senderName(senderName)
                    .senderImageBase64(senderImageBase64)
                    .status(ReviewStatus.OPEN)   // 👈 AJOUT OBLIGATOIRE
                    .build();
            Notification saved = notificationRepository.save(n);
            // 👇 LOG DEBUG
            log.info("✅ NOTIF CREATED id={} for recipientId={} message={}",
                    saved.getId(), u.getId(), message);
        }
        }


    @Transactional
    public void deleteForUser(Long notifId, Long userId) {
        long rows = notificationRepository.deleteByIdAndRecipientId(notifId, userId);
        if (rows == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification introuvable");
        }
    }

    @Transactional
    public long deleteAllReadForUser(Long userId) {
        return notificationRepository.deleteAllByRecipientIdAndReadTrue(userId);
    }
    @Transactional
    public void notifyUserWithResult(User recipient, String message, Long resultId, Long formationId, String formationTitle) {
        if (recipient == null) return;

        QuizResult result = quizResultRepository.findById(resultId).orElse(null);

        Notification n = Notification.builder()
                .message(message)
                .timestamp(LocalDateTime.now())
                .read(false)
                .recipient(recipient)
                .status(ReviewStatus.OPEN)
                .targetResultId(resultId)        // lien vers QuizResult
                .targetFormationId(formationId) // lien vers Formation
                .targetFormationTitle(formationTitle)
                .targetQuizId(result != null && result.getQuiz() != null ? result.getQuiz().getQId() : null) // 👈
                .build();

        notificationRepository.save(n);
    }



}
