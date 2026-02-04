package com.visteon.visteonapp.controller;

import com.visteon.visteonapp.entities.*;
import com.visteon.visteonapp.repositories.QuizResultRepository;
import com.visteon.visteonapp.repositories.UserRepository;
import com.visteon.visteonapp.services.ActionHistoryService;
import com.visteon.visteonapp.services.NotificationService;
import com.visteon.visteonapp.services.QuestionService;
import com.visteon.visteonapp.services.QuizService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;
import java.util.HashMap;
import java.util.Map;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;

@RestController
@CrossOrigin
@RequestMapping("/question")

public class QuestionController {
    @Autowired
    private QuestionService questionService;
    @Autowired
    private QuizService quizService;
    @Autowired
    private QuizResultRepository quizResultRepository;
    @Autowired
    private NotificationService notificationService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ActionHistoryService actionHistoryService;

    @PostMapping("/")
    public ResponseEntity<?> addQuestion(@RequestBody Question question) {
        System.out.println("=== Question Reçue ===");
        System.out.println("content: " + question.getContent());
        System.out.println("option1: " + question.getOption1());
        System.out.println("option2: " + question.getOption2());
        System.out.println("option3: " + question.getOption3());
        System.out.println("option4: " + question.getOption4());
        System.out.println("answer: " + question.getAnswer());
        System.out.println("quiz.qid: " + (question.getQuiz() != null ? question.getQuiz().getQId() : "null"));

        // Vérifier si l'ID du quiz est valide et le récupérer de la base de données
        if (question.getQuiz() == null || question.getQuiz().getQId() == null) {
            return ResponseEntity.badRequest().body("Quiz ID est manquant");
        }

        // Vérifie si le quiz avec cet ID existe dans la base de données
        Quiz quiz = this.quizService.getQuiz(question.getQuiz().getQId());
        if (quiz == null) {
            return ResponseEntity.badRequest().body("Quiz non trouvé");
        }

        // Associer le quiz à la question
        question.setQuiz(quiz);

        // Enregistrer la question
        this.questionService.addQuestion(question);

        return ResponseEntity.ok(Collections.singletonMap("message", "Question ajoutée avec succès"));
    }
    @PostMapping("/upload-image")
    public ResponseEntity<Map<String, Object>> uploadImage(@RequestParam("upload") MultipartFile file) {
        try {
            String uploadDir = "uploads";
            Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();

            // Crée le dossier si nécessaire
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Nom de fichier unique
            String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // URL publique (servie par FileController déjà existant)
            String fileUrl = "http://localhost:8088/files/" + filename;

            Map<String, Object> response = new HashMap<>();
            response.put("url", fileUrl); // CKEditor attend exactement { url: "..." }

            return ResponseEntity.ok(response);

        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", "Image upload failed"));
        }
    }



    //update the question
    @PutMapping("/")
    public ResponseEntity<Question> updateQuestion(@RequestBody Question question) {
        return ResponseEntity.ok(this.questionService.updateQuestion(question));
    }
    //get all question of any quid

    @GetMapping("/quiz/{qid}")
    public ResponseEntity<?> getQuestionsOfQuiz(@PathVariable("qid") Long qid) {
        Quiz quiz = this.quizService.getQuiz(qid);
        Set<Question> questions = quiz.getQuestions();
        List<Question> list = new ArrayList<>(questions);

        Collections.shuffle(list); // Si tu veux mélanger les questions
        return ResponseEntity.ok(list); // Supprimé le subList()
    }

    //get single question
    @GetMapping("/{quesId}")
    public Question get(@PathVariable("quesId") Long quesId) {
        return this.questionService.getQuestion(quesId);
    }
    //delete question
    @DeleteMapping("/{quesId}")
    public void delete(@PathVariable("quesId") Long quesId) {
        this.questionService.deleteQuestion(quesId);
    }

    @GetMapping("/quiz/all/{qid}")
    public ResponseEntity<?> getQuestionsOfQuizAdmin(@PathVariable("qid") Long qid) {
        Quiz quiz = new Quiz();
        quiz.setQId(qid);

        Set<Question> questionsOfQuiz = this.questionService.getQuestionsOfQuiz(quiz);
        return ResponseEntity.ok(questionsOfQuiz);
    }

    //eval quiz
    //eval quiz

    @PostMapping("/eval-quiz")
    public ResponseEntity<?> evalQuiz(@RequestBody List<Question> questions,
                                      @RequestParam Long userId) {

        if (questions == null || questions.isEmpty()) {
            return ResponseEntity.badRequest().body("Aucune question reçue !");
        }

        double marksGot = 0;
        int correctAnswers = 0;
        int attempted = 0;

        Quiz quiz = quizService.getQuiz(questions.get(0).getQuiz().getQId());
        if (quiz == null) {
            return ResponseEntity.badRequest().body("Quiz introuvable !");
        }

        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("Utilisateur introuvable !");
        }

        // ✅ Points par question
        double marksPerQuestion = Double.parseDouble(quiz.getMaxMarks()) / questions.size();

        for (Question q : questions) {
            Question dbQuestion = questionService.get(q.getQuestId());

            if (dbQuestion != null) {
                switch (dbQuestion.getType()) {

                    case "truefalse":
                    case "multiple":
                        if (!dbQuestion.isAllowMultiple()) {
                            // ✅ Réponse unique
                            if (dbQuestion.getAnswer() != null &&
                                    dbQuestion.getAnswer().equals(q.getGivenAnswer())) {
                                correctAnswers++;
                                marksGot += marksPerQuestion;
                            }
                            if (q.getGivenAnswer() != null && !q.getGivenAnswer().isBlank()) {
                                attempted++;
                            }
                        } else {
                            // ✅ Réponses multiples
                            if (dbQuestion.getAnswers() != null && q.getGivenAnswers() != null) {
                                if (dbQuestion.getAnswers().equals(q.getGivenAnswers())) {
                                    correctAnswers++;
                                    marksGot += marksPerQuestion;
                                }
                                if (!q.getGivenAnswers().isEmpty()) {
                                    attempted++;
                                }
                            }
                        }
                        break;

                    case "matching":
                        if (dbQuestion.getPairs() != null && q.getPairs() != null) {
                            boolean allCorrect = true;
                            int localAttempted = 0;

                            for (MatchingPair correctPair : dbQuestion.getPairs()) {
                                // Cherche la réponse donnée pour ce leftValue
                                MatchingPair userPair = q.getPairs().stream()
                                        .filter(p -> p.getLeftValue().equalsIgnoreCase(correctPair.getLeftValue()))
                                        .findFirst()
                                        .orElse(null);

                                if (userPair != null) {
                                    localAttempted++;
                                    if (userPair.getUserAnswer() == null ||
                                            !userPair.getUserAnswer().equalsIgnoreCase(correctPair.getRightValue())) {
                                        allCorrect = false;
                                    }
                                } else {
                                    allCorrect = false;
                                }
                            }

                            if (localAttempted > 0) attempted++;
                            if (allCorrect) {
                                correctAnswers++;
                                marksGot += marksPerQuestion;
                            }
                        }
                        break;

                }
            }
        }

        // ✅ Sauvegarde du résultat
        QuizResult result = new QuizResult();
        result.setUser(user);
        result.setQuiz(quiz);
        result.setScore(marksGot);
        result.setCorrectAnswers(correctAnswers);
        result.setAttempted(attempted);

        QuizResult savedResult = quizResultRepository.save(result);

        // 🔹 Log apprenant
        actionHistoryService.logAction(
                user,
                "QUIZ_COMPLETED",
                "A complété le quiz '" + quiz.getTitle() + "' avec " + marksGot + " points",
                savedResult.getId(),
                "QuizResult",
                quiz.getTitle()
        );

        // 🔹 Log formateur
        if (quiz.getFormation() != null && quiz.getFormation().getFormateur() != null) {
            User formateur = quiz.getFormation().getFormateur();
            actionHistoryService.logAction(
                    formateur,
                    "APPRENTICE_COMPLETED",
                    user.getName() + " a complété le quiz '" + quiz.getTitle() + "'",
                    savedResult.getId(),
                    "QuizResult",
                    quiz.getTitle()
            );
        }

        // 🔹 Notification formateur
        if (quiz.getFormation() != null) {
            User recipient = quiz.getFormation().getFormateur();
            if (recipient != null && !recipient.getId().equals(user.getId())) {
                String message = user.getName() + " a complété le quiz '" + quiz.getTitle() + "'";
                notificationService.notifyUserWithResult(
                        recipient,
                        message,
                        savedResult.getId(),
                        quiz.getFormation().getId(),
                        quiz.getFormation().getTitle()
                );
            }
        }

        // ✅ Retour JSON
        Map<String, Object> map = Map.of(
                "marksGot", marksGot,
                "correctAnswers", correctAnswers,
                "attempted", attempted,
                "maxMarks", Double.parseDouble(quiz.getMaxMarks())
        );

        return ResponseEntity.ok(map);
    }

}