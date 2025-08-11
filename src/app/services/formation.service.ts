// services/formation.service.ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Formation } from '../models/formation';
import { Observable } from 'rxjs';

export interface FormationLight {
  id: number;
  title: string;
  imageBase64: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class FormationService {
  private baseUrl = 'http://localhost:8088/api/formations';

  constructor(private http: HttpClient) {}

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
  searchFormations(departmentId: number, categoryId?: number, lineId?: number): Observable<Formation[]> {
    const params = new URLSearchParams();
    params.set('departmentId', String(departmentId));
    if (categoryId) params.set('categoryId', String(categoryId));
    if (lineId) params.set('lineId', String(lineId));
    return this.http.get<Formation[]>(`${this.baseUrl}/search?${params.toString()}`);
  }

  getFormationCount(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/count`);
  }

  getGlobalProgress(formationId: number) {
    return this.http.get<number>(`http://localhost:8088/api/courses/formation/${formationId}/global-progress`);
  }

  deleteFormation(id: number): Observable<void> {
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

}
