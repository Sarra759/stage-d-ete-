package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.Quiz;
import com.visteon.visteonapp.entities.QuizResult;
import com.visteon.visteonapp.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface QuizResultRepository extends JpaRepository<QuizResult, Long> {

    // 🔹 Tous les résultats liés aux quiz d’un formateur
    @Query("""
        select qr from QuizResult qr
        where qr.quiz.formation.formateur = :formateur
    """)
    List<QuizResult> findAllForFormateur(@Param("formateur") User formateur);

    // 🔹 Résultats d’un quiz précis appartenant à un formateur
    @Query("""
        select qr from QuizResult qr
        where qr.quiz.qId = :quizId
          and qr.quiz.formation.formateur = :formateur
    """)
    List<QuizResult> findByQuizIdForFormateur(@Param("quizId") Long quizId,
                                              @Param("formateur") User formateur);

    // 🔹 Recherche admin (filtres par formation, quiz, user…)
    @Query("""
        select qr from QuizResult qr
        where (:fromDate   is null or qr.completedAt >= :fromDate)
          and (:toDate     is null or qr.completedAt <  :toDate)
          and (:formationId is null or qr.quiz.formation.id = :formationId)
          and (:quizId      is null or qr.quiz.qId          = :quizId)
          and (:userId      is null or qr.user.id           = :userId)
        order by qr.completedAt desc
    """)
    List<QuizResult> searchAdmin(
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate,
            @Param("formationId") Long formationId,
            @Param("quizId") Long quizId,
            @Param("userId") Long userId
    );

    // Vérifier si un user a déjà tenté un quiz
    boolean existsByQuizAndUser(Quiz quiz, User user);

    // Résultats d’un quiz
    List<QuizResult> findByQuiz_qId(Long quizId);

    // Résultats d’un utilisateur
    List<QuizResult> findByUser_Id(Long userId);

    // Résultats d’une formation entière
    List<QuizResult> findByQuiz_Formation_Id(Long formationId);

    // Résultats par formation + formateur
    @Query("SELECT qr FROM QuizResult qr " +
            "WHERE qr.quiz.formation.id = :formationId " +
            "AND qr.quiz.formation.formateur.id = :formateurId")
    List<QuizResult> findByFormationIdAndFormateurId(Long formationId, Long formateurId);
    List<QuizResult> findByQuiz(Quiz quiz);

}
