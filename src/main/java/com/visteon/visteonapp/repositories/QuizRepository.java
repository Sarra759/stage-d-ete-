package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByFormation_Id(Long formationId);
    // ✅ unique quiz global d'une formation
    Optional<Quiz> findByFormation_IdAndGlobalTrue(Long formationId);
    List<Quiz> findByGlobalTrue();                 // ✅ tous les “quiz formation” (globaux), toutes formations
    List<Quiz> findByGlobalTrueAndFormation_CreatedBy_Id(Long userId);
    List<Quiz> findByGlobalTrueAndFormation_Formateur_Id(Long userId);

}
