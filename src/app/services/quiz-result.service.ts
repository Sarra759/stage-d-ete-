import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const baseUrl = 'http://localhost:8088'; // remplace si nécessaire

@Injectable({
  providedIn: 'root'
})
export class QuizResultService {
  constructor(private http: HttpClient) {}

  getResultsByFormateur(formateurId: number): Observable<any[]> {
    return this.http.get<any[]>(`${baseUrl}/quiz-result/by-formateur/${formateurId}`);
  }

  getResultsByFormateurAndQuiz(formateurId: number, quizId: number): Observable<any[]> {
    return this.http.get<any[]>(`${baseUrl}/quiz-result/by-formateur/${formateurId}/quiz/${quizId}`);
  }

}
