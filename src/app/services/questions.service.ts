import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {Quiz} from "./quiz.service";

const BASE_URL = 'http://localhost:8088/question'; // Update if your backend uses a different port
export interface Question {
  questId: number;
  content: string;
  image?: string;
  option1?: string;
  option2?: string;
  option3?: string;
  option4?: string;
  answer?: string;
  type?: string; // 'single' or 'multiple'
  quiz: Quiz;

}

@Injectable({
  providedIn: 'root',
})
export class QuestionService {
  constructor(private http: HttpClient) {}

  // ✅ Add a new question
  public addQuestion(question: any): Observable<any> {
    return this.http.post(`${BASE_URL}/`, question);
  }

  // ✅ Update an existing question
  public updateQuestion(question: any): Observable<any> {
    return this.http.put(`${BASE_URL}/`, question);
  }

  // ✅ Get all questions of a quiz (by qid)
  public getQuestionsOfQuiz(qid: number): Observable<any> {
    return this.http.get(`${BASE_URL}/quiz/all/${qid}`);
  }

  // ✅ Get a single question by ID
  public getQuestion(quesId: number): Observable<any> {
    return this.http.get(`${BASE_URL}/${quesId}`);
  }

  // ✅ Delete a question by ID
  public deleteQuestion(quesId: number): Observable<any> {
    return this.http.delete(`${BASE_URL}/${quesId}`);
  }
}
