import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
export interface Quiz {
  qid?: number;  // ✅ facultatif lors de l'ajout

  title: string;
  description: string;
  maxMarks: string;
  numberOfQuestions: string;
  active: boolean;
  section?: {
    id: number;
    title?: string;  // ⬅️ Ajoute "?" ici
}}

@Injectable({
  providedIn: 'root'
})


export class QuizService {

  private baseUrl = 'http://localhost:8088/quiz'; // ou l'URL de ton backend

  constructor(private http: HttpClient) {
  }

  addQuiz(quiz: Quiz): Observable<Quiz> {
    return this.http.post<Quiz>(`${this.baseUrl}/quiz1`, quiz);
  }

  getQuizzesByFormation(formationId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/formation/${formationId}`);
  }
  deleteQuiz(qId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${qId}`);
  }

//get the single quiz
  getQuiz(qId: number): Observable<Quiz> {
    return this.http.get<Quiz>(`${this.baseUrl}/${qId}`);
  }

  updateQuiz(quiz: any) {
    return this.http.put(`${this.baseUrl}/quiz2`, quiz);
  }

  getVisibleQuizzes(formationId: number, userId: number): Observable<Quiz[]> {
    return this.http.get<Quiz[]>(`${this.baseUrl}/visible?formationId=${formationId}&userId=${userId}`);
  }


}
