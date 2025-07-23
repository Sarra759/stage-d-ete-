import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Formation } from '../models/formation';
import {map, Observable} from 'rxjs';
export interface FormationLight {
  id: number;
  title: string;
  imageBase64: string;
  createdAt: string; // ou Date selon ton back
}

@Injectable({
  providedIn: 'root'
})
export class FormationService {
  private baseUrl = 'http://localhost:8088/api/formations';

  constructor(private http: HttpClient) {}

  createFormation(form: Formation, currentUserId: number, animateurId: number): Observable<Formation> {
    return this.http.post<Formation>(`${this.baseUrl}/create?currentUserId=${currentUserId}&animateurId=${animateurId}`, form);
  }


  getAllFormations(): Observable<Formation[]> {
  return this.http.get<Formation[]>('http://localhost:8088/api/formations/dto');
}


getMyCourses(userId: number) {
  return this.http.get<Formation[]>(`${this.baseUrl}/my-courses/${userId}`);
}



  getFormationById(id: number): Observable<Formation> {
    return this.http.get<Formation>(`${this.baseUrl}/${id}`);
  }

  getFormationsByDepartment(department: string): Observable<Formation[]> {
  return this.http.get<Formation[]>(`http://localhost:8088/api/formations/department/${department}`);
}

getFormationsByDepartmentAndCategory(department: string, category: string): Observable<Formation[]> {
  return this.http.get<Formation[]>(`${this.baseUrl}/department/${department}/category/${category}`);
}
  getFormationsVisibleTo(role: string): Observable<Formation[]> {
    return this.http.get<Formation[]>(`http://localhost:8088/api/formations/visible-to/${role}`);
  }

getFormationDTOById(id: number): Observable<Formation> {
  return this.http.get<Formation>(`${this.baseUrl}/dto/${id}`);
}

  getFormationsByDeptCatLigne(department: string, category: string, ligne: string) {
    return this.http.get<Formation[]>(
      `${this.baseUrl}/department/${department}/category/${category}/ligne/${ligne}`
    );
  }

  getFormationCount(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/count`);
  }
  getUserProgress(formationId: number, userId: number): Observable<number> {
    return this.http.get<number>(`http://localhost:8088/api/courses/progress?formationId=${formationId}&userId=${userId}`);
  }
  getFormationsByRole(role: string): Observable<Formation[]> {
    return this.http.get<Formation[]>(`${this.baseUrl}/visible-to/${role}`);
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

// ✅ Correct : formations déjà inclus dans baseUrl
  getFormationMembers(formationId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${formationId}/members`);
  }


  searchFormations(department: string, category?: string, ligne?: string): Observable<Formation[]> {
    const params = new URLSearchParams();
    params.set('department', department);
    if (category) params.set('category', category);
    if (ligne) params.set('ligne', ligne);

    return this.http.get<Formation[]>(`${this.baseUrl}/search?${params.toString()}`);
  }

}
