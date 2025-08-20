import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ActionHistory {
  id: number;
  userId: number;
  userName: string;
  role: string;
  actionType: string;
  description: string;
  actionDate: string;
  targetId: number;
  targetType: string;
  targetName: string;
}

@Injectable({
  providedIn: 'root'
})
export class HistoryService {
  private baseUrl = 'http://localhost:8088/api/history'; // adapte ton port backend

  constructor(private http: HttpClient) {}

  // Récupérer tout l’historique
  getAll(): Observable<ActionHistory[]> {
    return this.http.get<ActionHistory[]>(this.baseUrl);
  }

  // Récupérer l’historique d’un utilisateur spécifique
  getByUser(userId: number): Observable<ActionHistory[]> {
    return this.http.get<ActionHistory[]>(`${this.baseUrl}/user/${userId}`);
  }
}
