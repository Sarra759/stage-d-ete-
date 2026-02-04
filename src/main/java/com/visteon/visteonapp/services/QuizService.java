package com.visteon.visteonapp.services;

import com.visteon.visteonapp.dto.QuizDTO;
import com.visteon.visteonapp.entities.Formation;
import com.visteon.visteonapp.entities.Question;
import com.visteon.visteonapp.entities.Quiz;
import com.visteon.visteonapp.entities.User;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface QuizService {
    public Quiz addQuiz(Quiz quiz);
    public Quiz updateQuiz(Quiz quiz);
    public Set<Quiz> getQuizzes();
    public Quiz getQuiz(Long quizId);
    public void deleteQuiz(Long quizId);
    List<Quiz> getQuizzesByFormation(Long formationId);
    QuizDTO convertToDTO(Quiz quiz);

    Quiz addGlobalQuiz(Long formationId, Quiz quiz);
    Optional<Quiz> getGlobalQuiz(Long formationId);
    List<Quiz> getAllFormationGlobalQuizzes();         // ✅ tous les quiz de formation (globaux) sur tout le site

    List<QuizDTO> getVisibleGlobalQuizForUser(Long formationId, User currentUser);

    public Quiz updateGlobalQuiz(Long formationId, Quiz request) ;
    List<QuizDTO> getMyGlobalQuizzes(Long userId);
    public void deleteQuizById(Long qid);

    public Quiz saveGeneratedQuiz(Formation formation, String quizJson);
}
