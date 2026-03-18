import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OrgContextService } from './org-context.service';

@Injectable({ providedIn: 'root' })
export class ExamService {
  private get apiUrl(): string {
    return `${environment.apiUrl}${this.orgContext.getApiPrefix()}/exams`;
  }

  constructor(private http: HttpClient, private orgContext: OrgContextService) {}

  getAll(academicYear?: string, term?: string, status?: string, classId?: string): Observable<any[]> {
    const params: any = {};
    if (academicYear) params.academicYear = academicYear;
    if (term) params.term = term;
    if (status) params.status = status;
    if (classId) params.classId = classId;
    return this.http.get<any[]>(this.apiUrl, { params });
  }

  getById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  getByClass(classId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/by-class/${classId}`);
  }

  create(data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }

  update(id: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data);
  }

  updateStatus(id: string, status: string): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${id}/status`, { status });
  }

  delete(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
