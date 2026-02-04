package com.visteon.visteonapp.repositories;

import com.visteon.visteonapp.entities.Question;
import com.visteon.visteonapp.entities.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Set;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    Set<Question> findByQuiz(Quiz quiz);
    // This interface will inherit methods for CRUD operations from JpaRepository
    // Additional custom query methods can be defined here if needed
}
