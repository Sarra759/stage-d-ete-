package com.visteon.visteonapp.services;

import com.visteon.visteonapp.entities.Question;
import com.visteon.visteonapp.entities.Quiz;

import java.util.Set;

public interface QuestionService {

    public Question addQuestion(Question question);

    public Question updateQuestion(Question question);

    public Set<Question>getQuestions();
    public Question getQuestion(Long questionId);
    public Set<Question>getQuestionsOfQuiz(Quiz quiz);

    public void deleteQuestion(Long questId);

    public Question get(Long questionId);

}
