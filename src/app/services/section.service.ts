import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Section {
  id: number;
  title: string;
  formationId?: number;
  quiz?: any; // 👈 ajoute cette ligne pour indiquer que "quiz" peut exister

}
export interface SectionWithCourseDTO {
  sectionTitle: string;
  courseContent: string;
  courseType: string;
  formationId: number;
}
@Injectable({ providedIn: 'root' })
export class SectionService {
  private baseUrl = 'http://localhost:8088/api/sections';

  constructor(private http: HttpClient) {}

  getSectionsByFormation(formationId: number): Observable<Section[]> {
    return this.http.get<Section[]>(`${this.baseUrl}/formation/${formationId}`);
  }

  createSection(formationId: number, section: { title: string }): Observable<Section> {
    return this.http.post<Section>(`${this.baseUrl}/formation/${formationId}`, section);
  }

  updateSection(id: number, title: string): Observable<Section> {
    return this.http.put<Section>(`${this.baseUrl}/${id}`, { title });
  }

  deleteSection(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
  addSectionWithCourse(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/with-course`, formData);
  }

}
