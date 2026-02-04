import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatbotService {
  private baseUrl = 'http://localhost:8088/chatbot';

  constructor(private http: HttpClient) {}

  startChat(role: string, userId: number) {
    return this.http.get<any[]>(`http://localhost:8088/chatbot/start/${role}/${userId}`);
  }

  selectFormation(formationId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/selectFormation/${formationId}`);
  }

  askQuestion(formationId: number, message: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/ask/${formationId}`, { message });
  }

}
