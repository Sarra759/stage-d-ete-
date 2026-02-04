package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.entities.Formation;
import com.visteon.visteonapp.entities.FormationStatus;
import com.visteon.visteonapp.entities.UserRole;
import com.visteon.visteonapp.repositories.FormationRepository;
import com.visteon.visteonapp.services.FormationContentService;
import com.visteon.visteonapp.services.OpenRouterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/chatbot")
public class ChatbotController {

    @Autowired
    private FormationRepository formationRepository;

    @Autowired
    private FormationContentService formationContentService;

    @Autowired
    private OpenRouterService openRouterService;

    // 1. Démarrage : liste des formations
    // 1. Démarrage : liste des formations
    @GetMapping("/start/{role}/{userId}")
    public ResponseEntity<?> startChat(@PathVariable String role, @PathVariable Long userId) {
        UserRole enumRole;
        try {
            enumRole = UserRole.valueOf(role); // ex: "CADRE" -> UserRole.CADRE
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("❌ Rôle invalide : " + role);
        }

        List<Formation> publishedFormations;

        if (enumRole == UserRole.Operateur) {
            // opérateur → logique spécifique
            publishedFormations = formationRepository.findVisibleToUser(enumRole, userId);
        } else {
            // cadre / formateur / admin
            publishedFormations = formationRepository.findVisibleToRole(enumRole);
            // 🚫 on exclut celles créées ou animées par l’utilisateur connecté
            publishedFormations = publishedFormations.stream()
                    .filter(f -> !f.getCreatedBy().getId().equals(userId) &&
                            (f.getFormateur() == null || !f.getFormateur().getId().equals(userId)))
                    .toList();
        }

        if (publishedFormations.isEmpty()) {
            return ResponseEntity.ok(
                    List.of(Map.of(
                            "id", 0,
                            "title", "⚠️ Aucune formation disponible pour votre rôle"
                    ))
            );
        }

        List<Map<String, Object>> list = publishedFormations.stream()
                .map(f -> Map.<String, Object>of(
                        "id", f.getId(),
                        "title", f.getTitle()
                ))
                .toList();

        return ResponseEntity.ok(list);
    }

    // 2. Sélection formation
    @GetMapping("/selectFormation/{formationId}")
    public ResponseEntity<Map<String, Object>> selectFormation(@PathVariable Long formationId) {
        Formation formation = formationRepository.findById(formationId)
                .filter(f -> f.getStatus() == FormationStatus.PUBLISHED)
                .orElseThrow(() -> new RuntimeException("Formation not found or not published"));

        Map<String, Object> response = new HashMap<>();
        response.put("title", formation.getTitle());
        response.put("message", "Vous avez choisi : " + formation.getTitle() +
                ". Voici des questions que vous pouvez poser :");
        response.put("suggestedQuestions", List.of(
                "Quels sont les objectifs de cette formation ?",
                "Quelles sont les sections de cette formation ?",
                "Quels sont les cours inclus ?",
                "Donne-moi un résumé du contenu."
        ));

        return ResponseEntity.ok(response);
    }


    // 3. Poser une question libre à l’IA
    @PostMapping("/ask/{formationId}")
    public ResponseEntity<Map<String, Object>> askQuestion(
            @PathVariable Long formationId,
            @RequestBody Map<String, String> body) throws IOException {

        String question = body.getOrDefault("message", "");
        String content = formationContentService.buildFormationContent(formationId);

        // IA répond
        String reply = openRouterService.askFormationQuestion(content, question);

        // Construire la réponse enrichie
        Map<String, Object> response = new HashMap<>();
        response.put("reply", reply);
        response.put("nextMessage", "❓ Quelle est la prochaine question que vous souhaitez poser ?");
        response.put("suggestedQuestions", List.of(
                "Quels sont les objectifs de cette formation ?",
                "Quelles sont les sections de cette formation ?",
                "Quels sont les cours inclus ?",
                "Donne-moi un résumé du contenu."
        ));

        return ResponseEntity.ok(response);
    }

    // 4. Obtenir un résumé de la formation
    @GetMapping("/summarize/{formationId}")
    public ResponseEntity<String> summarizeFormation(@PathVariable Long formationId) throws IOException {
        Formation formation = formationRepository.findById(formationId)
                .orElseThrow(() -> new RuntimeException("Formation not found"));

        String content = formationContentService.buildFormationContent(formationId);
        String summary = openRouterService.summarizeFormation(content, formation.getTitle());

        return ResponseEntity.ok(summary);
    }
}
