package com.visteon.visteonapp.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.visteon.visteonapp.dto.FormationLightDTO;
import com.visteon.visteonapp.dto.QuizDTO;
import com.visteon.visteonapp.dto.SectionDTO;
import com.visteon.visteonapp.entities.*;
import com.visteon.visteonapp.repositories.FormationRepository;
import com.visteon.visteonapp.repositories.QuestionRepository;
import com.visteon.visteonapp.repositories.QuizRepository;
import com.visteon.visteonapp.repositories.QuizResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class QuizServiceImpl implements QuizService {
    @Autowired
    private QuizRepository quizRepository;
    @Autowired
    private FormationRepository formationRepository;
    @Autowired

    private QuizResultRepository quizResultRepository;

    @Autowired
    private ActionHistoryService historyService;
    @Autowired
    private QuestionRepository questionRepository;

    @Override
    public Quiz addQuiz(Quiz quiz) {
        Quiz saved = this.quizRepository.save(quiz);

        // LOG
        Formation formation = saved.getFormation();
        String formationInfo = (formation != null) ? " (Formation : " + formation.getTitle() + ")" : "";

        historyService.logAction(
                formation != null ? formation.getCreatedBy() : null,
                "CREATE",
                "Création du quiz : " + saved.getTitle() + formationInfo,
                saved.getQId(),
                "Quiz",
                saved.getTitle()
        );
        return saved;
    }

    @Override
    public Quiz updateQuiz(Quiz quiz) {
        Quiz existingQuiz = quizRepository.findById(quiz.getQId())
                .orElseThrow(() -> new RuntimeException("Quiz not found"));
        existingQuiz.setTitle(quiz.getTitle());
        existingQuiz.setDescription(quiz.getDescription());
        existingQuiz.setMaxMarks(quiz.getMaxMarks());
        existingQuiz.setNumberOfQuestions(quiz.getNumberOfQuestions());
        existingQuiz.setActive(quiz.isActive());
        existingQuiz.setFormation(quiz.getFormation()); // ✅ on garde uniquement la formation

        Quiz updated = quizRepository.save(existingQuiz);

        // LOG
        historyService.logAction(
                existingQuiz.getFormation().getCreatedBy(),
                "UPDATE",
                "Mise à jour du quiz : " + updated.getTitle(),
                updated.getQId(),
                "Quiz",
                updated.getTitle()
        );

        return updated;

    }

    @Override
    public Set<Quiz> getQuizzes() {
        return new HashSet<>(this.quizRepository.findAll());
    }

    @Override
    public Quiz getQuiz(Long quizId) {
        return this.quizRepository.findById(quizId).get();
    }

    public void deleteQuiz(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz non trouvé avec l'id : " + quizId));

        // ✅ Détacher de la formation (sécurité pour éviter les références persistées)
        if (quiz.getFormation() != null) {
            quiz.setFormation(null);
        }

        quizRepository.delete(quiz);
        // LOG
        historyService.logAction(
                quiz.getFormation() != null ? quiz.getFormation().getCreatedBy() : null,
                "DELETE",
                "Suppression du quiz : " + quiz.getTitle(),
                quiz.getQId(),
                "Quiz",
                quiz.getTitle()
        );

    }


    @Override
    public List<Quiz> getQuizzesByFormation(Long formationId) {
        return quizRepository.findByFormation_Id(formationId); // ✅ corrigé
    }

    public QuizDTO convertToDTO(Quiz quiz) {
        QuizDTO dto = new QuizDTO();
        dto.setQId(quiz.getQId());
        dto.setTitle(quiz.getTitle());
        dto.setDescription(quiz.getDescription());
        dto.setMaxMarks(quiz.getMaxMarks());
        dto.setNumberOfQuestions(quiz.getNumberOfQuestions());
        dto.setActive(quiz.isActive());
        // NEW
        dto.setGlobal(quiz.isGlobal());
        if (quiz.getFormation() != null) {
            FormationLightDTO f = new FormationLightDTO();
            f.setId(quiz.getFormation().getId());
            f.setTitle(quiz.getFormation().getTitle()); // ou getName()
            dto.setFormation(f);
        }

        return dto;
    }


    @Override
    public Quiz addGlobalQuiz(Long formationId, Quiz request) {
        Formation formation = formationRepository.findById(formationId)
                .orElseThrow(() -> new IllegalArgumentException("Formation introuvable: " + formationId));
        // Un seul quiz global par formation
        quizRepository.findByFormation_IdAndGlobalTrue(formationId).ifPresent(q -> {
            throw new IllegalStateException("Cette formation possède déjà un quiz global.");
        });
        // Règles métier du global
        request.setQId(null);          // sécurité: forcer la création
        request.setFormation(formation);
        request.setGlobal(true);

        Quiz saved = quizRepository.save(request);

        // LOG

        String formationInfo = " (Formation : " + formation.getTitle() + ")";

        // LOG
        historyService.logAction(
                formation.getCreatedBy(),
                "CREATE",
                "Création du quiz global : " + saved.getTitle() + formationInfo,
                saved.getQId(),
                "Quiz",
                saved.getTitle()
        );
        return saved;
    }


    @Override
    public Optional<Quiz> getGlobalQuiz(Long formationId) {
        return quizRepository.findByFormation_IdAndGlobalTrue(formationId);
    }

    @Override
    public List<Quiz> getAllFormationGlobalQuizzes() {
        return quizRepository.findByGlobalTrue();
    }
    @Override
    public List<QuizDTO> getVisibleGlobalQuizForUser(Long formationId, User currentUser) {
        var maybeGlobal = quizRepository.findByFormation_IdAndGlobalTrue(formationId);
        if (maybeGlobal.isEmpty()) return List.of();

        Quiz quiz = maybeGlobal.get();
        Formation formation = quiz.getFormation();
        if (formation == null) return List.of();

        // --- rôles ---
        UserRole role = currentUser.getRole();
        boolean isAdmin = role == UserRole.ADMIN;
        boolean isCadre = role == UserRole.Cadre;
        boolean isFormateur = role == UserRole.Formateur;
        boolean isOperateur = role == UserRole.Operateur;

        // --- rôle listé par la formation ---
        boolean roleListed = formation.getVisibleTo() != null
                && formation.getVisibleTo().contains(role);

        // === Scopes pour OPERATEUR ===
        boolean sameDepartment = false;
        if (formation.getDepartment() != null
                && currentUser.getDepartments() != null
                && !currentUser.getDepartments().isEmpty()) {
            Long fDeptId = formation.getDepartment().getId();
            sameDepartment = currentUser.getDepartments().stream()
                    .anyMatch(d -> d != null && d.getId() != null && d.getId().equals(fDeptId));
        }

        boolean sameCategory = true;
        if (formation.getCategory() != null) {
            Long fCatId = formation.getCategory().getId();
            sameCategory = currentUser.getCategories() != null
                    && currentUser.getCategories().stream()
                    .anyMatch(c -> c != null && c.getId() != null && c.getId().equals(fCatId));
        }

        boolean sameLine = true;
        if (formation.getLines() != null && !formation.getLines().isEmpty()) {
            var userLines = currentUser.getLines();
            sameLine = userLines != null && userLines.stream().anyMatch(ul ->
                    ul != null && ul.getId() != null &&
                            formation.getLines().stream().anyMatch(fl ->
                                    fl != null && fl.getId() != null && fl.getId().equals(ul.getId())
                            )
            );
        }

        boolean operatorScopeOk = roleListed && sameDepartment && sameCategory && sameLine;
        boolean isPublished = quiz.isActive();

        // --- ⚠️ Exclure le créateur ou formateur de cette formation ---
        boolean isCreator = formation.getCreatedBy() != null
                && currentUser.getId().equals(formation.getCreatedBy().getId());

        boolean isAssignedFormateur = formation.getFormateur() != null
                && currentUser.getId().equals(formation.getFormateur().getId());

        if (isCreator || isAssignedFormateur) {
            return List.of(); // ❌ ils ne voient pas leurs propres quiz globaux
        }

        // --- droits ---
        boolean allowedPublished =
                isAdmin
                        || (isCadre && roleListed)         // cadre → publié
                        || (isOperateur && operatorScopeOk); // opérateur → publié + scope
        // 🚫 Formateur exclu ci-dessus

        boolean allowedDraft =
                isAdmin;
                           // cadre → brouillon aussi

        boolean allowed = isPublished ? allowedPublished : allowedDraft;
        if (!allowed) return List.of();
        QuizDTO dto = convertToDTO(quiz);
        boolean attempted = quizResultRepository.existsByQuizAndUser(quiz, currentUser);
        dto.setAttempted(attempted);
        return List.of(dto);
    }
    @Override
    public Quiz updateGlobalQuiz(Long formationId, Quiz request) {
        // 1) Récupérer le quiz global existant
        Quiz global = quizRepository.findByFormation_IdAndGlobalTrue(formationId)
                .orElseThrow(() -> new IllegalStateException("Aucun quiz global pour cette formation."));

        // 2) Si on veut autoriser un changement de formation via le body
        if (request.getFormation() != null
                && request.getFormation().getId() != null
                && !request.getFormation().getId().equals(global.getFormation().getId())) {

            Long targetFormationId = request.getFormation().getId();

            quizRepository.findByFormation_IdAndGlobalTrue(targetFormationId).ifPresent(q -> {
                throw new IllegalStateException("La formation cible possède déjà un quiz global.");
            });

            Formation target = formationRepository.findById(targetFormationId)
                    .orElseThrow(() -> new IllegalArgumentException("Formation cible introuvable: " + targetFormationId));
            global.setFormation(target);
        }

        // 3) Mettre à jour les champs éditables
        global.setTitle(request.getTitle());
        global.setDescription(request.getDescription());
        global.setMaxMarks(request.getMaxMarks());
        global.setNumberOfQuestions(request.getNumberOfQuestions());
        global.setActive(request.isActive()); // ✅ Active ou pas

        // 4) Forcer les règles du quiz global
        global.setGlobal(true);


        Quiz updated = quizRepository.save(global);

        Formation formation = updated.getFormation();
        String formationInfo = (formation != null) ? " (Formation : " + formation.getTitle() + ")" : "";

        // LOG
        historyService.logAction(
                formation != null ? formation.getCreatedBy() : null,
                "UPDATE",
                "Mise à jour du quiz global : " + updated.getTitle() + formationInfo,
                updated.getQId(),
                "Quiz",
                updated.getTitle()
        );

        return updated;
    }

    @Override
    public List<QuizDTO> getMyGlobalQuizzes(Long userId) {
        // quiz globaux où je suis créateur OU formateur
        List<Quiz> mine = new java.util.ArrayList<>();
        mine.addAll(quizRepository.findByGlobalTrueAndFormation_CreatedBy_Id(userId));
        mine.addAll(quizRepository.findByGlobalTrueAndFormation_Formateur_Id(userId));

        // dédoublonner au cas où
        return mine.stream()
                .distinct()
                .map(this::convertToDTO)
                .toList();
    }


    public QuizDTO convertToDTO(Quiz quiz, User user) {
        QuizDTO dto = new QuizDTO();
        dto.setQId(quiz.getQId());
        dto.setTitle(quiz.getTitle());
        dto.setDescription(quiz.getDescription());
        dto.setMaxMarks(quiz.getMaxMarks());
        dto.setNumberOfQuestions(quiz.getNumberOfQuestions());
        dto.setActive(quiz.isActive());
        dto.setGlobal(quiz.isGlobal());

        // 👉 Vérifie si ce user a déjà un QuizResult pour ce quiz
        boolean attempted = quizResultRepository.existsByQuizAndUser(quiz, user);
        dto.setAttempted(attempted);

        return dto;

    }

    @Override
    public void deleteQuizById(Long qid) {
        Quiz quiz = quizRepository.findById(qid)
                .orElseThrow(() -> new IllegalStateException("Quiz introuvable"));
        Formation formation = quiz.getFormation();

        // 🔍 Sauvegarder le user AVANT de détacher la formation
        User createdBy = quiz.getFormation() != null ? quiz.getFormation().getCreatedBy() : null;
        String formationInfo = (formation != null) ? " (Formation : " + formation.getTitle() + ")" : "";

        // Supprimer les résultats associés
        quizResultRepository.deleteAll(quizResultRepository.findByQuiz(quiz));

        // Détacher formation si nécessaire
        quiz.setFormation(null);

        // Supprimer le quiz
        quizRepository.delete(quiz);

        // Log avec user non null
        // LOG
        historyService.logAction(
                createdBy,
                "DELETE",
                "Suppression du quiz : " + quiz.getTitle() + formationInfo,
                quiz.getQId(),
                "Quiz",
                quiz.getTitle()
        );
    }
    public Quiz saveGeneratedQuiz(Formation formation, String quizJson) {
        Quiz quiz = new Quiz();
        quiz.setTitle("Quiz Global - " + formation.getTitle());
        quiz.setFormation(formation);
        quiz.setGlobal(true);
        quiz = quizRepository.save(quiz);

        ObjectMapper mapper = new ObjectMapper();
        try {
            JsonNode root = mapper.readTree(quizJson).get("questions");
            for (JsonNode q : root) {
                Question question = new Question();
                question.setContent(q.get("content").asText());

                String type = q.get("type").asText();
                question.setType(type);

                // === Gestion des options ===
                if (q.has("options")) {
                    ArrayNode options = (ArrayNode) q.get("options");

                    // ✅ cas spécial TRUE_FALSE : injecter Vrai/Faux si vide
                    if ("TRUE_FALSE".equalsIgnoreCase(type) && options.size() == 0) {
                        question.setOption1("Vrai");
                        question.setOption2("Faux");
                    } else {
                        if (options.size() > 0) question.setOption1(options.get(0).asText());
                        if (options.size() > 1) question.setOption2(options.get(1).asText());
                        if (options.size() > 2) question.setOption3(options.get(2).asText());
                        if (options.size() > 3) question.setOption4(options.get(3).asText());
                    }
                }

                // === Réponse ===
                JsonNode answerNode = q.get("answer");
                if (answerNode != null) {
                    question.setAnswer(answerNode.asText()); // toujours string
                }

                question.setQuiz(quiz);
                questionRepository.save(question);
            }
        } catch (Exception e) {
            throw new RuntimeException("Erreur parsing quiz IA", e);
        }

        return quiz;
    }

}
