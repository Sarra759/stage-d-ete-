import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable, catchError, throwError, map} from 'rxjs';
import {Department, UserRole} from '../models/user';
import {Categorie} from "../models/formation";

export interface LoginRequest {
  email: string;
  password: string;

}
export interface Notification {
  id: number;
  message: string;
  timestamp: string;
  read: boolean;
  avatar?: string;
  userName?: string;
  senderName?: string;           // ✅ ajouté
  senderImageBase64?: string;    // ✅ ajouté   // <-- pour l’image utilisateur
}
export interface User {
  id: number; // PAS: id?: number
  name?: string;
  email?: string;
  password: string;
  role?: UserRole;
  skills?: string;              // Exemple : "Java, Angular"
  department?: Department;
  plainPassword?: string; // 👈 AJOUTER ICI
  category?: Categorie;  // ✅ Ajouter ceci
  ligne?: string;        // ✅ Ajouter ceci
  imageBase64?: string;
  // Maintenant typé avec enum
}

export interface UserInfoDTO {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
  lastSeen: Date;
  imageBase64?: string;
  plainPassword?: string; // 👈 AJOUTER ICI
  category?: Categorie;
  department?: Department;// ✅ Ajouter ceci
  ligne?: string;
}


export interface LoginResponse {
  id: number;
  email: string;
  name: string;         // 👈 Ajoute ce champ !
  role: string;
  message: string;
  imageBase64: string; // ✅ Ajoute ce champ

}
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl = 'http://localhost:8088/api/auth';
  private forgotPasswordUrl = 'http://localhost:8088/forgot-password';
  private notificationsBaseUrl = 'http://localhost:8088/api/notifications';
  private userFilterUrl = 'http://localhost:8088/api/auth/filter'; // ✅ Correction ici

  private httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };

  constructor(private http: HttpClient) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, request, this.httpOptions).pipe(
      catchError(error => throwError(() => error))
    );
  }

  register(user: User): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/register`, user, this.httpOptions).pipe(
      catchError(error => throwError(() => error))
    );
  }

  logout(): Observable<any> {
    return this.http.post(`${this.baseUrl}/logout`, {}, this.httpOptions).pipe(
      catchError(error => throwError(() => error))
    );
  }

  sendOtp(email: string): Observable<any> {
    return this.http.post(
      `${this.forgotPasswordUrl}/verifMail/${encodeURIComponent(email)}`,
      {},
      { responseType: 'text' as const }
    ).pipe(
      catchError(error => throwError(() => error))
    );
  }

  verifyOtp(otp: number, email: string): Observable<any> {
    return this.http.post(
      `${this.forgotPasswordUrl}/verifyOtp/${otp}/${encodeURIComponent(email)}`,
      {},
      { responseType: 'text' as const }
    ).pipe(
      catchError(error => throwError(() => error))
    );
  }

 changePassword(email: string, data: { password: string; repeatPassword: string }): Observable<string> {
  return this.http.post(
    `${this.forgotPasswordUrl}/changePassword/${encodeURIComponent(email)}/`,
    data,
    {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
      responseType: 'text' as const  // ✅ Important ici
    }
  ).pipe(
    catchError(error => throwError(() => error))
  );
}

  getUsersByRole(role: string): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/role/${role}`);
  }


  getOperateurs(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/operateurs`);
  }


  getTrainersByDepartment(department: string): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/trainers-by-department/${department}`).pipe(
      catchError(error => throwError(() => error))
    );
  }

  getOperateurCount(): Observable<number> {
    return this.http.get<User[]>(`${this.baseUrl}/operateurs`).pipe(
      map(users => users.length)
    );
  }

  getAllUsers(): Observable<UserInfoDTO[]> {
    return this.http.get<UserInfoDTO[]>(`${this.baseUrl}/users`);
  }
  logoutWithId(userId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/logout/${userId}`, {}, this.httpOptions).pipe(
      catchError(error => throwError(() => error))
    );
  }

  getUserNotifications(userId: number): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.notificationsBaseUrl}/user/${userId}`);
  }

  markNotificationAsRead(notificationId: number): Observable<void> {
    return this.http.post<void>(`${this.notificationsBaseUrl}/mark-as-read/${notificationId}`, {});
  }

  deleteUserById(id: number): Observable<string> {
    // 👇 ajoute responseType: 'text'
    return this.http.delete(
      `${this.baseUrl}/admin/users/${id}`,
      { responseType: 'text' }   // <-- ICI
    ).pipe(
      catchError(err => throwError(() => err))
    );
  }

  getOperateursFiltrés(department: string, category: string, ligne: string): Observable<User[]> {
    return this.http.get<User[]>(this.userFilterUrl, {
      params: { department, category, ligne }
    }).pipe(catchError(err => throwError(() => err)));
  }
  getCadreCount(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/cadres/count`);
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/users/${id}`);
  }
  getFormateurCount(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/count/formateurs`);
  }



}
