import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {map, Observable} from "rxjs";
export interface Quiz {
  qid?: number;  // ✅ facultatif lors de l'ajout

  title: string;
  description: string;
  maxMarks: string;
  numberOfQuestions: string;
  active: boolean;
  global?: boolean;           // ✅ utile pour distinguer global/section
  formation?: {
    id: number;
    title?: string;  // <-- ajouté
  };  section?: {
    id: number;
    title?: string;  // ⬅️ Ajoute "?" ici
}
  attempted?: boolean;  // 👈 ajoute ça
}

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
  getAllGlobalQuizzes(): Observable<Quiz[]> {
    return this.http.get<Quiz[]>(`${this.baseUrl}/formations/quizzes/global`);
  }

  createGlobalQuiz(formationId: number, payload: Partial<Quiz>): Observable<Quiz> {
    return this.http.post<Quiz>(`${this.baseUrl}/formations/${formationId}/global`, payload);
  }

  // quiz.service.ts
  // services/quiz.service.ts
  getVisibleGlobalQuizByFormation(formationId: number, userId: number) {
    // le backend renvoie List<QuizDTO> => ici: Observable<QuizDTO[]>
    return this.http.get<Quiz[]>(
      `${this.baseUrl}/formations/${formationId}/global/visible?userId=${userId}`
    );
  }

// quiz.service.ts
  getMyGlobalQuizzes(userId: number) {
    return this.http.get<Quiz[]>(`${this.baseUrl}/my/global?userId=${userId}`);
  }

// services/quiz.service.ts
  updateGlobalQuiz(formationId: number, quiz: Partial<Quiz> & { qid: number }): Observable<Quiz> {
    return this.http.put<Quiz>(`${this.baseUrl}/formations/${formationId}/global`, quiz);
  }
  deleteQuizG(qid: number) {
    return this.http.delete(`${this.baseUrl}/quizG/${qid}`, { responseType: 'text' });
  }

  proposeQuiz(fid: number) {
    return this.http.post<string>(
      `http://localhost:8088/quiz/propose/${fid}`,
      {},
      { responseType: 'text' as 'json' }
    );
  }
  chatWithIA(formationId: number, message: string) {
    return this.http.post(
      `${this.baseUrl}/chat/${formationId}`,
      { message },
      { responseType: 'text' }
    );
  }

  saveChatMessage(
    formationId: number,
    fromUserId: number | null,
    fromUserName: string,
    text: string
  ) {
    return this.http.post("http://localhost:8088/chat/save", {
      formationId,
      fromUserId,
      fromUserName,
      text
    });
  }


  getChatHistory(formationId: number) {
    return this.http.get<any[]>(`http://localhost:8088/chat/history/${formationId}`);
  }

}
