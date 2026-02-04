import { Injectable } from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {Observable, catchError, throwError, map} from 'rxjs';
import { UserRole} from '../models/user';
import {Ligne} from "../models/Ligne";
import {Category} from "../models/Category";
import {Department} from "../models/department";

export interface LoginRequest {
  email: string;
  password: string;

}
export interface RegisterUserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  skills?: string | null;
  imageBase64?: string | null;
  departments?: { id: number }[];
  categories?: { id: number }[];
  lines?: { id: number }[];
}
export interface Notification {
  status: string;
  id: number;
  message: string;
  timestamp: string;
  read: boolean;
  avatar?: string;
  userName?: string;
  senderName?: string;
  senderImageBase64?: string;
}
export interface User {
  id?: number;  // rendre optionnel ici
  name?: string;
  email?: string;
  password: string;
  role?: UserRole;
  skills?: string;              // Exemple : "Java, Angular"
  departmentId?: number | null;
  categoryId?: number | null;
  lineId?: number | null;  plainPassword?: string; // 👈 AJOUTER ICI
  imageBase64?: string;


  departments?: { id: number; name: string }[];
  categories?: { id: number; name: string }[];
  lines?: { id: number; nom: string }[];
  // Maintenant typé avec enum
}
// 👇 ajoute ce type


export interface UserInfoDTO {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
  lastSeen: string | Date | null;   // ✅ accepte null
  imageBase64?: string;
  plainPassword?: string; // 👈 AJOUTER ICI
  departmentId?: number | null;
  categoryId?: number | null;
  lineId?: number | null;

}


export interface LoginResponse {
  id: number;
  email: string;
  name: string;         // 👈 Ajoute ce champ !
  role: string;
  message: string;
  imageBase64: string;
  token: string;  // ✅ Ajout obligatoire
// ✅ Ajoute ce champ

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
  register(user: RegisterUserPayload): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/register`, user, this.httpOptions)
      .pipe(catchError(error => throwError(() => error)));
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


  getOperateurs(): Observable<UserInfoDTO[]> {
    return this.http.get<UserInfoDTO[]>(`${this.baseUrl}/operators`);
  }

  addOperateur(payload: {
    name: string;
    email: string;
    password: string;
    departmentIds?: number[];
    categoryIds?: number[];
    lineIds?: number[];
    imageBase64?: string | null;
  }): Observable<UserInfoDTO> {
    return this.http.post<UserInfoDTO>(`${this.baseUrl}/operators`, payload);
  }

  getTrainersByDepartment(departmentId: number): Observable<User[]> {
    return this.http
      .get<User[]>(`${this.baseUrl}/trainers-by-department/${departmentId}`)
      .pipe(catchError(error => throwError(() => error)));
  }


// Compter les opérateurs via l'endpoint /role/{role}
  getOperateurCount(): Observable<number> {
    return this.http.get<User[]>(`${this.baseUrl}/role/Operateur`).pipe(
      map(users => users.length)
    );
  }

// URL correcte pour le compteur des cadres
  getCadreCount(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/count/cadres`);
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
  // service Angular (exemple)
  getOperateursFiltrés(
    departmentId: number | null,
    categoryId: number | null,
    lineIds: number[] | null,        // ✅ tableau ici
    role: string
  ) {
    let params = new HttpParams();
    if (departmentId != null) params = params.set('departmentId', departmentId);
    if (categoryId  != null) params = params.set('categoryId',  categoryId);

    if (lineIds && lineIds.length) {
      lineIds.forEach(id => params = params.append('lineIds', String(id))); // ✅ répéter lineIds
    }

    if (role) params = params.set('role', role);
    return this.http.get<User[]>(`${this.baseUrl}/filter`, { params });
  }


  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/users/${id}`);
  }
  getFormateurCount(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/count/formateurs`);
  }


  getDepartments() {
    return this.http.get<Department[]>('http://localhost:8088/departments')
      .pipe(catchError(err => throwError(() => err)));
  }

  getCategoriesByDepartment(departmentId: number) {
    // Option A (si endpoint ajouté côté back)
    return this.http.get<Category[]>(`http://localhost:8088/categories/by-department/${departmentId}`)
      .pipe(catchError(err => throwError(() => err)));

    // Option B (fallback sans endpoint) :
    // return this.http.get<Category[]>(`http://localhost:8088/categories`).pipe(
    //   map(list => list.filter(c => c.department?.id === departmentId))
    // );
  }
  getLinesByCategory(categoryId: number) {
    // Option A
    return this.http.get<Ligne[]>(`http://localhost:8088/lignes/by-category/${categoryId}`)
      .pipe(catchError(err => throwError(() => err)));

    // Option B (fallback) :
    // return this.http.get<Ligne[]>(`http://localhost:8088/lignes`).pipe(
    //   map(list => list.filter(l => l.category?.id === categoryId))
    // );
  }
  // user-service.service.ts
  getActiveUsersStats(hours: number = 24) {
    return this.http.get<{ count: number; change: number }>(
      `${this.baseUrl}/stats/active?hours=${hours}`
    );
  }

  pingPresence(userId: number) {
    return this.http.post<void>(`${this.baseUrl}/presence/ping/${userId}`, {});
  }

  softLogout(userId: number) {
    const url = `${this.baseUrl}/logout/${userId}`;
    const blob = new Blob([], { type: 'application/json' });
    navigator.sendBeacon(url, blob);
  }


  addOperator(operator: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/operators`, operator);
  }
  // ✅ Upload image
  uploadProfileImage(userId: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(`${this.baseUrl}/upload/${userId}`, formData);
  }

  updateUser(userId: number, payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/users/${userId}`, payload, this.httpOptions)
      .pipe(catchError(err => throwError(() => err)));
  }
// user-service.service.ts
  resetPassword(userId: number) {
    const token = sessionStorage.getItem("token"); // JWT stocké après login
    return this.http.post<any>(
      `http://localhost:8088/api/auth/admin/users/${userId}/reset-password`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
  }
  createOperator(payload: RegisterUserPayload) {
    return this.http.post<any>(`http://localhost:8088/api/auth/operators`, payload);
  }


  changePassword1(userId: number, oldPassword: string, newPassword: string, confirmPassword: string) {
    return this.http.post(`${this.baseUrl}/users/${userId}/change-password`, {
      oldPassword,
      newPassword,
      confirmPassword
    });
  }



}
