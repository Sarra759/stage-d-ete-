import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Course } from '../models/course';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private baseUrl = 'http://localhost:8088/api/courses';

  constructor(private http: HttpClient) {}

  getCoursesByFormation(formationId: number): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.baseUrl}/formation/${formationId}`);
  }

  createCourse(course: Course): Observable<Course> {
    return this.http.post<Course>(this.baseUrl, course);
  }

  getVisibleCourses(formationId: number, userId: number, role: string): Observable<Course[]> {
    return this.http.get<Course[]>(
      `${this.baseUrl}/formation/${formationId}/visible`,
      { params: { userId, role } }
    );
  }

  updateCourseWithFile(id: number, file: File, title: string, type: string): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('type', type);

    return this.http.put<Course>(`${this.baseUrl}/${id}/upload`, formData);
  }


  updateCourse(id: number, title: string, type: string) {
    return this.http.put<Course>(`http://localhost:8088/api/courses/${id}`, {
      title,
      type
    });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
  grantAccess(courseId: number, userId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${courseId}/grant`, {}, {
      params: { userId }
    });
  }
  getCoursesVisible(formationId: number, userId: number, role: string): Observable<Course[]> {
    return this.http.get<Course[]>(`http://localhost:8088/api/courses/formation/${formationId}/visible`, {
      params: { userId, role }
    });
  }


  getAccessUserIds(courseId: number): Observable<number[]> {
    return this.http.get<number[]>(`${this.baseUrl}/${courseId}/access-users`);
  }
  updateAccessUsers(courseId: number, userIds: number[]): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${courseId}/access-users`, userIds);
  }
  grantAccessToMultiple(courseId: number, userIds: number[]) {
    return this.http.post<void>(`${this.baseUrl}/${courseId}/grant-multiple`, userIds);
  }toggleVisibility(courseId: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${courseId}/toggle-visibility`, {});
  }



  // ⬅️ Enregistre un accès réel à un cours par un utilisateur


  // ⬅️ Récupère tous les accès réels effectués par un utilisateur
  getRealAccessesByUser(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/user/${userId}/real-accesses`);
  }
  getPlannedAccessesByFormation(formationId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/formation/${formationId}/planned-accesses`);
  }
  recordRealAccess(courseId: number, userId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${courseId}/view`, null, {
      params: { userId }
    });
  }

  getViewedCourseIds(formationId: number, userId: number): Observable<number[]> {
    return this.http.get<number[]>(`${this.baseUrl}/viewed`, {
      params: { formationId, userId }
    });
  }

  getRealAccessesByFormation(formationId: number) {
    return this.http.get<any[]>(`http://localhost:8088/api/courses/real-accesses/${formationId}`);
  }

}
