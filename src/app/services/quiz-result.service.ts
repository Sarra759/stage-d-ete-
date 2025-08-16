import { Injectable } from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import { Observable } from 'rxjs';

const baseUrl = 'http://localhost:8088'; // remplace si nécessaire
export interface QuizResultAdminDTO {
  resultId: number;
  userId: number | null;
  userName: string | null;
  userEmail: string | null;
  userRole: string | null;            // ⬅️ ajouté// ⬅️ nouveau
  formationId: number | null;
  formationTitle: string | null;
  sectionId: number | null;
  sectionTitle: string | null;
  quizId: number | null;
  quizTitle: string | null;
  score: number;
  correctAnswers: number;
  attempted: number;
  quizMaxMarks?: string | number;   // ⬅️ ICI
  completedAt: string;
  eligibleForCertificate: boolean; // ✅ ajouté
  certificateGenerated: boolean;   // ✅ ajout

}
@Injectable({
  providedIn: 'root'
})
export class QuizResultService {
  constructor(private http: HttpClient) {}

  getResultsByFormateur(formateurId: number): Observable<any[]> {
    return this.http.get<any[]>(`${baseUrl}/quiz-result/by-formateur/${formateurId}`);
  }


  getResultsByFormateurAndQuiz(formateurId: number, quizId: number): Observable<QuizResultAdminDTO[]> {
    return this.http.get<QuizResultAdminDTO[]>(`${baseUrl}/quiz-result/by-formateur/${formateurId}/quiz/${quizId}`);
  }


  getAdminResults(filters?: {
    formationId?: number; sectionId?: number; quizId?: number; userId?: number;
    fromDate?: string; toDate?: string; // ← ajout
  }) {
    let params = new HttpParams();
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== null) params = params.set(k, String(v));
      });
    }
    return this.http.get<QuizResultAdminDTO[]>(`${baseUrl}/quiz-result/admin`, { params });
  }

  downloadCertificate(resultId: number, minPercent: number = 90) {
    const url = `${baseUrl}/quiz-result/${resultId}/certificate`;
    return this.http.get(url, {
      params: { minPercent: minPercent.toString() },
      responseType: 'blob'
    });
  }
  getResultById(resultId: number) {
    return this.http.get<QuizResultAdminDTO>(`${baseUrl}/quiz-result/${resultId}`);
  }

  generateCertificate(resultId: number, minPercent: number = 90) {
    return this.http.post(`${baseUrl}/quiz-result/${resultId}/certificate/generate`, null, {
      params: { minPercent: minPercent.toString() },
      responseType: 'blob'
    });
  }

}
