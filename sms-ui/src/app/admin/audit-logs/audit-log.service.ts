import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OrgContextService } from '../../shared/services/org-context.service';

export interface AuditLog {
  _id: string;
  organizationId: string;
  branchId: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  status: 'success' | 'failure';
  statusCode: number;
  category: string;
  module: string;
  description: string;
  resourceType: string;
  resourceId: string;
  ipAddress: string;
  userAgent: string;
  details: any;
  errorMessage: string;
  duration: number;
  createdAt: string;
}

export interface AuditLogResponse {
  logs: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuditLogStats {
  total: number;
  totalSuccess: number;
  totalFailure: number;
  last24h: number;
  last7d: number;
  categoryBreakdown: { _id: string; count: number }[];
}

export interface AuditLogQuery {
  page?: number;
  limit?: number;
  category?: string;
  status?: string;
  userId?: string;
  action?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}

@Injectable({ providedIn: 'root' })
export class AuditLogService {
  private get apiUrl(): string {
    return `${environment.apiUrl}${this.orgContext.getApiPrefix()}/audit-logs`;
  }

  constructor(private http: HttpClient, private orgContext: OrgContextService) {}

  getLogs(query: AuditLogQuery = {}): Observable<AuditLogResponse> {
    let params = new HttpParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });
    return this.http.get<AuditLogResponse>(this.apiUrl, { params });
  }

  getStats(): Observable<AuditLogStats> {
    return this.http.get<AuditLogStats>(`${this.apiUrl}/stats`);
  }

  cleanup(retentionDays: number): Observable<{ deleted: number; cutoffDate: string }> {
    return this.http.post<{ deleted: number; cutoffDate: string }>(`${this.apiUrl}/cleanup`, {
      retentionDays,
    });
  }
}
