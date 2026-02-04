package com.visteon.visteonapp.services;

import com.visteon.visteonapp.entities.Question;
import com.visteon.visteonapp.entities.Quiz;
import com.visteon.visteonapp.repositories.QuestionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;
@Service
public class QuestionServiceImpl implements QuestionService {
    @Autowired
    private QuizService quizService;

    @Autowired
    private QuestionRepository questionRepository;

    @Override
    public Question addQuestion(Question question) {
        Long quizId = question.getQuiz().getQId();

        // Récupère le quiz persistant depuis la base
        Quiz quiz = quizService.getQuiz(quizId);

        // Réassigne à la question
        question.setQuiz(quiz);

        // ✅ Associer chaque pair avec la question avant save
        if (question.getPairs() != null) {
            question.getPairs().forEach(p -> p.setQuestion(question));
        }


        return this.questionRepository.save(question);
    }
    @Override
    public Question updateQuestion(Question question) {
        Long quizId = question.getQuiz().getQId();
        Quiz quiz = quizService.getQuiz(quizId); // 🔁 Charger le quiz existant
        question.setQuiz(quiz);

        if (question.getPairs() != null) {
            question.getPairs().forEach(p -> p.setQuestion(question));
        }// ✅ Réattacher le quiz persistant
        return this.questionRepository.save(question);
    }
    @Override
    public Set<Question> getQuestions() {
        return new HashSet<>(this.questionRepository.findAll());
    }

    @Override
    public Question getQuestion(Long questionId) {
        return this.questionRepository.findById(questionId).get();
    }

    @Override
    public Set<Question> getQuestionsOfQuiz(Quiz quiz) {
        return this.questionRepository.findByQuiz(quiz);
    }

    @Override
    public void deleteQuestion(Long questId) {
Question question =new Question();
question.setQuestId(questId);
this.questionRepository.delete(question);
    }

    @Override
    public Question get(Long questionId) {
        return this.questionRepository.getOne(questionId);
    }
}
