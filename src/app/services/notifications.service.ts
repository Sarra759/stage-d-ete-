import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
export type NotifStatus = 'OPEN' | 'APPROVED' | 'REJECTED';
export interface Notification {
  id: number;
  message: string;
  timestamp: string;
  read: boolean;
  senderName: string;
  senderImageBase64?: string;
  targetFormationId?: number | null;
  resolvedByName?: string | null;   // 👈 important
  // NEW (facultatif mais pratique pour l’UI)
  status?: NotifStatus;
  targetFormationTitle?: string | null;
  targetResultId?: number;  // 👈 ajouté
  targetQuizId?: number;
  quizId?: number;
  quizTitle?: string;// 👈 ajouté
}
@Injectable({
  providedIn: 'root'
})
export class NotificationsService {
  private baseUrl = 'http://localhost:8088/api/notifications'; // adapte si besoin
  constructor(private http: HttpClient) { }
  // ✅ Récupérer les notifications d’un utilisateur
  getNotificationsForUser(userId: number): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.baseUrl}/user/${userId}`);
  }
  // ✅ Marquer une notification comme lue
  markAsRead(notificationId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/mark-as-read/${notificationId}`, {});
  }
  getUnreadCountForUser(userId: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/user/${userId}/unread-count`);
  }
  deleteNotification(id: number, userId: number) {
    return this.http.delete<void>(`${this.baseUrl}/${id}/user/${userId}`);
  }
  deleteAllRead(userId: number) {
    return this.http.delete<number>(`${this.baseUrl}/user/${userId}/read`);
  }
}
