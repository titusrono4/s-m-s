import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AuditLog {
  _id: string;
  userId: string;
  action: string;
  module: string;
  details: any;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AuditLogService {
  private baseUrl = '/api/audit-logs';
  constructor(private http: HttpClient) {}

  getLogs(): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.baseUrl);
  }
}
