// services/formation.service.ts
import {HttpClient, HttpParams} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Formation } from '../models/formation';
import { Observable } from 'rxjs';

export interface FormationLight {
  id: number;
  title: string;
  imageBase64: string;
  createdAt: string;
  createdById: number;   // 👈 ajouté
  published: boolean;
}
export interface FormationPreviewDTO {
  id: number;
  title: string;
  departmentName?: string;
  categoryName?: string;
  description?: string;  // ← ajoute ceci
  lineNames?: string[];
  formateurName?: string;
  visibleTo?: string[]; // 👈 ajoute ceci

}

export interface FormationView {
  userName: string;
  userEmail: string;
  viewedAt: string;
}



@Injectable({ providedIn: 'root' })
export class FormationService {
  private baseUrl = 'http://localhost:8088/api/formations';
  private baseUrlViews = 'http://localhost:8088/api/formations1';
  constructor(private http: HttpClient) {
  }

  getAllFormations(): Observable<Formation[]> {
    return this.http.get<Formation[]>(`${this.baseUrl}/dto`);
  }

  getMyCourses(userId: number) {
    return this.http.get<Formation[]>(`${this.baseUrl}/my-courses/${userId}`);
  }

  createFormation(body: any, currentUserId: number) {
    return this.http.post(`${this.baseUrl}/create?currentUserId=${currentUserId}`, body);
  }

  getFormationById(id: number): Observable<Formation> {
    return this.http.get<Formation>(`${this.baseUrl}/${id}`);
  }

  // ▼▼ Utilisent maintenant DES IDs ▼▼
  getFormationsByDepartment(departmentId: number): Observable<Formation[]> {
    return this.http.get<Formation[]>(`${this.baseUrl}/department/${departmentId}`);
  }

  getFormationsByDepartmentAndCategory(departmentId: number, categoryId: number): Observable<Formation[]> {
    return this.http.get<Formation[]>(`${this.baseUrl}/department/${departmentId}/category/${categoryId}`);
  }

  getFormationsByDeptCatLine(departmentId: number, categoryId: number, lineId: number): Observable<Formation[]> {
    return this.http.get<Formation[]>(
      `${this.baseUrl}/department/${departmentId}/category/${categoryId}/line/${lineId}`
    );
  }

  getFormationsVisibleTo(role: string): Observable<Formation[]> {
    return this.http.get<Formation[]>(`${this.baseUrl}/visible-to/${role}`);
  }

  getFormationDTOById(id: number): Observable<Formation> {
    return this.http.get<Formation>(`${this.baseUrl}/dto/${id}`);
  }

  // Recherche générique avec query params (IDs)
  // formation.service.ts
  searchFormations(departmentId: number,
                   categoryId?: number,
                   lineId?: number,
                   role?: string,
                   userId?: number) {

    const params: any = { departmentId, role };

    if (categoryId != null) params.categoryId = categoryId;
    if (lineId != null) params.lineId = lineId;

    // 👇 On envoie l'userId uniquement pour l'opérateur
    if (role === 'OPERATEUR' && userId) {
      params.userId = userId;
    }

    return this.http.get<Formation[]>(`${this.baseUrl}/search`, { params });
  }

  getFormationCount(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/count`);
  }

  getGlobalProgress(formationId: number) {
    return this.http.get<number>(`http://localhost:8088/api/courses/formation/${formationId}/global-progress`);
  }


  deleteFormation(id: number) {
    return this.http.delete<void>(`${this.baseUrl}/delete/${id}`);
  }

  updateFormation(id: number, formation: Formation): Observable<Formation> {
    return this.http.put<Formation>(`${this.baseUrl}/update/${id}`, formation);
  }

  getLightFormationsByUser(userId: number): Observable<FormationLight[]> {
    return this.http.get<FormationLight[]>(`${this.baseUrl}/my-courses-light/${userId}`);
  }

  countFormationsCreatedByRole(role: string) {
    return this.http.get<number>(`${this.baseUrl}/created-by-role/${role}`);
  }

  getFormationMembers(formationId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${formationId}/members`);
  }

  // services/formation.service.ts
  getFormationsByRole(role: string): Observable<Formation[]> {
    return this.http.get<Formation[]>(`${this.baseUrl}/visible-to/${role}`);
  }


  approve(id: number, opts?: { notifId?: number; actorId?: number }) {
    let params = new HttpParams();
    if (opts?.notifId) params = params.set('notifId', String(opts.notifId));
    if (opts?.actorId) params = params.set('actorId', String(opts.actorId));
    return this.http.put<void>(`${this.baseUrl}/${id}/approve`, {}, {params});
  }


  reject(id: number, opts?: { reason?: string; notifId?: number; actorId?: number }) {
    let params = new HttpParams();
    if (opts?.reason) params = params.set('reason', opts.reason);
    if (opts?.notifId) params = params.set('notifId', String(opts.notifId));
    if (opts?.actorId) params = params.set('actorId', String(opts.actorId));
    return this.http.put<void>(`${this.baseUrl}/${id}/reject`, {}, {params});
  }

  getFormationPreviewById(id: number): Observable<FormationPreviewDTO> {
    return this.http.get<FormationPreviewDTO>(`${this.baseUrl}/preview/${id}`);
  }


  getPublishedFormations(): Observable<Formation[]> {
    return this.http.get<Formation[]>(`${this.baseUrl}/published`);
  }


  getFormationViews(formationId: number): Observable<FormationView[]> {
    return this.http.get<FormationView[]>(
      `http://localhost:8088/api/formations1/${formationId}/views`
    );
  }

  getFormationViewsCount(formationId: number) {
    return this.http.get<number>(
      `http://localhost:8088/api/formations1/${formationId}/view-count`
    );
  }


  // services/formation.service.ts
  getFormationsVisibleToByUser(role: string, userId: number): Observable<Formation[]> {
    return this.http.get<Formation[]>(`${this.baseUrl}/visible-to/${role}/user/${userId}`);
  }

}

