package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.dto.QuizDTO;
import com.visteon.visteonapp.entities.Formation;
import com.visteon.visteonapp.entities.Quiz;
import com.visteon.visteonapp.entities.User;
import com.visteon.visteonapp.repositories.FormationRepository;
import com.visteon.visteonapp.repositories.UserRepository;
import com.visteon.visteonapp.services.FormationContentService;
import com.visteon.visteonapp.services.OpenRouterService;
import com.visteon.visteonapp.services.QuizService;
import com.visteon.visteonapp.utils.PromptBuilder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.repository.support.SimpleJpaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@CrossOrigin // Ou spécifie ton front : "http://localhost:4200"
@RequestMapping("/quiz")
public class QuizController {
    @Autowired
    private QuizService quizService;
    @Autowired

    private UserRepository userRepository;

    @Autowired
    private FormationRepository formationRepository;   // ✅ ajouter ça

    @Autowired
    private FormationContentService formationContentService; // ✅ ajouter ça

    @Autowired
    private OpenRouterService openRouterService;
    @PostMapping("/quiz1")
    public ResponseEntity<Quiz> addQuiz(@RequestBody Quiz quiz) {
        return ResponseEntity.ok(quizService.addQuiz(quiz));
    }

    //update quiz
    @PutMapping("/quiz2")
    public ResponseEntity<Quiz> updateQuiz(@RequestBody Quiz quiz) {
        System.out.println("QID reçu: " + quiz.getQId()); // 🔍 debug

        return ResponseEntity.ok(quizService.updateQuiz(quiz));
    }

    //get quiz
    @GetMapping("/")
    public ResponseEntity<?> quizzes() {
        return ResponseEntity.ok(this.quizService.getQuizzes());
    }

    @GetMapping("/{qid}")
    public ResponseEntity<?> getQuizById(@PathVariable("qid") Long qid) {
        Quiz quiz = quizService.getQuiz(qid);

        if (quiz == null) {
            return ResponseEntity.status(404).body("Quiz not found");
        }

        // ✅ utiliser convertToDTO si tu veux renvoyer un DTO
        return ResponseEntity.ok(quizService.convertToDTO(quiz));
    }


    //delete quiz
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteQuiz(@PathVariable("id") Long id) {
        quizService.deleteQuiz(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Quiz supprimé avec succès.");
        return ResponseEntity.ok(response); // ✅ JSON {"message": "..."}
    }


    @GetMapping("/formation/{formationId}")
    public ResponseEntity<List<QuizDTO>> getQuizzesByFormation(@PathVariable Long formationId) {
        List<Quiz> quizzes = quizService.getQuizzesByFormation(formationId);
        List<QuizDTO> quizDtos = quizzes.stream()
                .map(quizService::convertToDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(quizDtos);
    }

    @PostMapping("/formations/{formationId}/global")
    public ResponseEntity<QuizDTO> createGlobalQuiz(
            @PathVariable Long formationId,
            @RequestBody Quiz payload) {
        Quiz created = quizService.addGlobalQuiz(formationId, payload);
        return ResponseEntity.ok(quizService.convertToDTO(created));  // ✅ DTO, pas l'entité
    }
    @GetMapping("/formations/{formationId}/global")
    public ResponseEntity<?> getGlobalQuiz(@PathVariable Long formationId) {
        return quizService.getGlobalQuiz(formationId)
                .map(q -> ResponseEntity.ok(quizService.convertToDTO(q)))  // ✅ DTO
                .orElseGet(() -> ResponseEntity.noContent().build());
    }
    // Idem: retourne DTOs pour les globaux
    @GetMapping("/formations/quizzes/global")
    public ResponseEntity<?> getAllFormationGlobalQuizzes() {
        return ResponseEntity.ok(
                quizService.getAllFormationGlobalQuizzes().stream()
                        .map(quizService::convertToDTO)
                        .collect(Collectors.toList())
        );
    }

    @PutMapping("/formations/{formationId}/global")
    public ResponseEntity<QuizDTO> updateGlobalQuiz(
            @PathVariable Long formationId,
            @RequestBody Quiz payload
    ) {
        Quiz updated = quizService.updateGlobalQuiz(formationId, payload);
        return ResponseEntity.ok(quizService.convertToDTO(updated));
    }

    // QuizController.java
    @GetMapping("/formations/{formationId}/global/visible")
    public ResponseEntity<List<QuizDTO>> getVisibleGlobalQuiz(
            @PathVariable Long formationId,
            @RequestParam Long userId
    ) {
        User currentUser = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        List<QuizDTO> list = quizService.getVisibleGlobalQuizForUser(formationId, currentUser);

        // 204 si aucun quiz global visible pour cet utilisateur/formation
        if (list.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        // 200 + liste (souvent 1 élément)
        return ResponseEntity.ok(list);
    }

    // QuizController.java

    // a) seulement les quiz globaux que j'ai "créés" (créateur ou formateur)
    @GetMapping("/my/global")
    public ResponseEntity<List<QuizDTO>> getMyGlobalQuizzes(@RequestParam Long userId) {
        return ResponseEntity.ok(quizService.getMyGlobalQuizzes(userId));
    }

    // ✅ Suppression par qid (id unique du quiz)
    @DeleteMapping("/quizG/{qid}")
    public ResponseEntity<?> deleteQuizG(@PathVariable Long qid) {
        quizService.deleteQuizById(qid);
        return ResponseEntity.ok("Quiz supprimé avec succès.");
    }

    @PostMapping("/validate/{formationId}")
    public ResponseEntity<Quiz> validateQuiz(
            @PathVariable Long formationId,
            @RequestBody String quizJson) {

        Formation formation = formationRepository.findById(formationId)
                .orElseThrow(() -> new RuntimeException("Formation introuvable"));

        // Sauvegarde en BDD
        Quiz quiz = quizService.saveGeneratedQuiz(formation, quizJson);

        return ResponseEntity.ok(quiz);
    }



}
