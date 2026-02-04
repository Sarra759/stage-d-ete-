package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.dto.MailBoddy;
import com.visteon.visteonapp.dto.QuizResultAdminDTO;
import com.visteon.visteonapp.entities.QuizResult;
import com.visteon.visteonapp.entities.User;
import com.visteon.visteonapp.repositories.QuizResultRepository;
import com.visteon.visteonapp.repositories.UserRepository;
import com.visteon.visteonapp.services.CertificateService;
import com.visteon.visteonapp.services.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/quiz-result")
@CrossOrigin
public class QuizResultController {

    @Autowired
    private QuizResultRepository quizResultRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CertificateService certificateService;

    @Autowired
    private EmailService emailService;

    // 🔹 Résultats pour un formateur
    @GetMapping("/by-formateur/{formateurId}")
    public ResponseEntity<?> getResultsForFormateur(@PathVariable Long formateurId) {
        User formateur = userRepository.findById(formateurId).orElse(null);
        if (formateur == null) {
            return ResponseEntity.badRequest().body("Formateur introuvable");
        }
        List<QuizResult> results = quizResultRepository.findAllForFormateur(formateur);
        return ResponseEntity.ok(results);
    }

    // 🔹 Résultats d’un quiz pour un formateur
    @GetMapping("/by-formateur/{formateurId}/quiz/{quizId}")
    public ResponseEntity<?> getResultsByQuizForFormateur(
            @PathVariable Long formateurId,
            @PathVariable Long quizId
    ) {
        User formateur = userRepository.findById(formateurId).orElse(null);
        if (formateur == null) {
            return ResponseEntity.badRequest().body("Formateur introuvable");
        }

        List<QuizResult> results = quizResultRepository.findByQuizIdForFormateur(quizId, formateur);

        var dto = results.stream().map(qr -> {
            var u = qr.getUser();
            var q = qr.getQuiz();
            var f = (q != null) ? q.getFormation() : null;

            return new QuizResultAdminDTO(
                    qr.getId(),
                    (u != null) ? u.getId() : null,
                    (u != null) ? u.getName() : null,
                    (u != null) ? u.getEmail() : null,
                    (u != null && u.getRole() != null) ? u.getRole().name() : null,
                    (q != null) ? q.getMaxMarks() : null,
                    (f != null) ? f.getId() : null,
                    (f != null) ? f.getTitle() : null,
                    (q != null) ? q.getQId() : null,
                    (q != null) ? q.getTitle() : null,
                    qr.getScore(),
                    qr.getCorrectAnswers(),
                    qr.getAttempted(),
                    qr.getCompletedAt(),
                    null, // percent calculable plus tard
                    false, // eligible
                    qr.getCertificateGenerated()
            );
        }).toList();

        return ResponseEntity.ok(dto);
    }

    // 🔹 Admin : recherche avancée
    @GetMapping("/admin")
    public ResponseEntity<List<QuizResultAdminDTO>> getResultsForAdmin(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime toDate,
            @RequestParam(required = false) Long formationId,
            @RequestParam(required = false) Long quizId,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false, defaultValue = "90") Integer minPercent
    ) {
        var results = quizResultRepository.searchAdmin(fromDate, toDate, formationId, quizId, userId);

        var dto = results.stream().map(qr -> {
            var u = qr.getUser();
            var q = qr.getQuiz();
            var f = (q != null) ? q.getFormation() : null;

            double score = qr.getScore();
            int max = parseIntSafe(q != null ? q.getMaxMarks() : null);
            Double percent = (max > 0) ? (score * 100.0) / max : null;
            boolean eligible = (percent != null && percent >= minPercent);

            return new QuizResultAdminDTO(
                    qr.getId(),
                    (u != null) ? u.getId() : null,
                    (u != null) ? u.getName() : null,
                    (u != null) ? u.getEmail() : null,
                    (u != null && u.getRole() != null) ? u.getRole().name() : null,
                    (q != null) ? q.getMaxMarks() : null,
                    (f != null) ? f.getId() : null,
                    (f != null) ? f.getTitle() : null,
                    (q != null) ? q.getQId() : null,
                    (q != null) ? q.getTitle() : null,
                    qr.getScore(),
                    qr.getCorrectAnswers(),
                    qr.getAttempted(),
                    qr.getCompletedAt(),
                    percent,
                    eligible,
                    qr.getCertificateGenerated()
            );
        }).toList();

        return ResponseEntity.ok(dto);
    }

    private int parseIntSafe(String s) {
        try {
            return (s == null) ? 0 : Integer.parseInt(s.trim());
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    // 🔹 Génération certificat par admin
    @PostMapping("/{resultId}/certificate/generate")
    public ResponseEntity<?> generateCertificate(
            @PathVariable Long resultId,
            @RequestParam(required = false, defaultValue = "90") Integer minPercent
    ) {
        var result = quizResultRepository.findById(resultId)
                .orElseThrow(() -> new RuntimeException("Résultat introuvable"));

        if (Boolean.TRUE.equals(result.getCertificateGenerated())) {
            return ResponseEntity.status(409).body(Map.of("error", "Certificat déjà généré !"));
        }

        var quiz = result.getQuiz();
        int max = parseIntSafe(quiz != null ? quiz.getMaxMarks() : null);
        double score = result.getScore();
        int percentInt = (int) Math.round((score * 100.0) / max);

        if (percentInt < minPercent) {
            return ResponseEntity.status(403).body(Map.of("error", "Non éligible au certificat"));
        }

        try {
            byte[] pdf = certificateService.generateQuizResultPDF(result, percentInt);

            result.setCertificateGenerated(true);
            quizResultRepository.save(result);

            User user = result.getUser();
            if (user != null && user.getEmail() != null) {
                MailBoddy mail = MailBoddy.builder()
                        .to(user.getEmail())
                        .subject("Votre certificat est disponible ✅")
                        .text("Bonjour " + user.getName() + ",\n\n" +
                                "Félicitations 🎉 ! Votre certificat pour la formation \"" +
                                (quiz != null ? quiz.getTitle() : "Formation") +
                                "\" a été validé par l’administrateur.\n\n" +
                                "Vous pouvez dès maintenant le télécharger depuis votre espace personnel.\n\n" +
                                "Cordialement,\nL’équipe Formation")
                        .build();

                emailService.sendSimpleMessage(mail);
            }

            String filename = "certificate-" + result.getId() + ".pdf";
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdf);

        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Erreur génération PDF"));
        }
    }

    // 🔹 Téléchargement certificat
    @GetMapping("/{resultId}/certificate")
    public ResponseEntity<byte[]> downloadCertificate(@PathVariable Long resultId) {
        var result = quizResultRepository.findById(resultId)
                .orElseThrow(() -> new RuntimeException("Résultat introuvable"));

        if (!Boolean.TRUE.equals(result.getCertificateGenerated())) {
            return ResponseEntity.status(403).body(null);
        }

        try {
            byte[] pdf = certificateService.generateQuizResultPDF(result, 100);
            String filename = "certificate-" + result.getId() + ".pdf";
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdf);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(null);
        }
    }

    // 🔹 Preview certificat
    @GetMapping("/{resultId}/certificate/preview")
    public ResponseEntity<byte[]> previewCertificate(@PathVariable Long resultId) {
        var result = quizResultRepository.findById(resultId)
                .orElseThrow(() -> new RuntimeException("Résultat introuvable"));

        if (!Boolean.TRUE.equals(result.getCertificateGenerated())) {
            return ResponseEntity.status(403).body(null);
        }

        try {
            byte[] pdf = certificateService.generateQuizResultPDF(result, 100);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=certificate-" + result.getId() + ".pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdf);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(null);
        }
    }

    // 🔹 Certificats d’un utilisateur
    @GetMapping("/certificates/{userId}")
    public ResponseEntity<List<QuizResultAdminDTO>> getCertificatesForUser(@PathVariable Long userId) {
        var results = quizResultRepository.searchAdmin(null, null, null, null, userId);

        var dto = results.stream().map(qr -> {
                    var u = qr.getUser();
                    var q = qr.getQuiz();
                    var f = (q != null) ? q.getFormation() : null;

                    int max = parseIntSafe(q != null ? q.getMaxMarks() : null);
                    double score = qr.getScore();
                    Double percent = (max > 0) ? (score * 100.0) / max : null;

                    return new QuizResultAdminDTO(
                            qr.getId(),
                            (u != null) ? u.getId() : null,
                            (u != null) ? u.getName() : null,
                            (u != null) ? u.getEmail() : null,
                            (u != null && u.getRole() != null) ? u.getRole().name() : null,
                            (q != null) ? q.getMaxMarks() : null,
                            (f != null) ? f.getId() : null,
                            (f != null) ? f.getTitle() : null,
                            (q != null) ? q.getQId() : null,
                            (q != null) ? q.getTitle() : null,
                            qr.getScore(),
                            qr.getCorrectAnswers(),
                            qr.getAttempted(),
                            qr.getCompletedAt(),
                            percent,
                            (percent != null && percent >= 90),
                            qr.getCertificateGenerated()
                    );
                })
                .filter(r -> Boolean.TRUE.equals(r.certificateGenerated()))
                .sorted(java.util.Comparator.comparing(QuizResultAdminDTO::completedAt).reversed())
                .toList();

        return ResponseEntity.ok(dto);
    }

    // 🔹 Résultat par ID
    @GetMapping("/{resultId}")
    public ResponseEntity<?> getResultById(@PathVariable Long resultId) {
        return quizResultRepository.findById(resultId)
                .map(qr -> {
                    var u = qr.getUser();
                    var q = qr.getQuiz();
                    var f = (q != null) ? q.getFormation() : null;

                    int max = parseIntSafe(q != null ? q.getMaxMarks() : null);
                    double score = qr.getScore();
                    Double percent = (max > 0) ? (score * 100.0) / max : null;
                    boolean eligible = (percent != null && percent >= 90);

                    QuizResultAdminDTO dto = new QuizResultAdminDTO(
                            qr.getId(),
                            (u != null) ? u.getId() : null,
                            (u != null) ? u.getName() : null,
                            (u != null) ? u.getEmail() : null,
                            (u != null && u.getRole() != null) ? u.getRole().name() : null,
                            (q != null) ? q.getMaxMarks() : null,
                            (f != null) ? f.getId() : null,
                            (f != null) ? f.getTitle() : null,
                            (q != null) ? q.getQId() : null,
                            (q != null) ? q.getTitle() : null,
                            qr.getScore(),
                            qr.getCorrectAnswers(),
                            qr.getAttempted(),
                            qr.getCompletedAt(),
                            percent,
                            eligible,
                            qr.getCertificateGenerated()
                    );

                    return ResponseEntity.ok(dto);
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
