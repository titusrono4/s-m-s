import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MaintenanceStatus {
  enabled: boolean;
  message: string;
  enabledAt?: string;
  updatedAt?: string;
}

@Injectable({ providedIn: 'root' })
export class MaintenanceService {
  private baseUrl = `${environment.apiUrl}/maintenance`;

  constructor(private http: HttpClient) {}

  getStatus(): Observable<MaintenanceStatus> {
    return this.http.get<MaintenanceStatus>(`${this.baseUrl}/status`);
  }

  enable(message: string): Observable<MaintenanceStatus> {
    return this.http.put<MaintenanceStatus>(`${this.baseUrl}/enable`, { message });
  }

  disable(): Observable<MaintenanceStatus> {
    return this.http.put<MaintenanceStatus>(`${this.baseUrl}/disable`, {});
  }
}
