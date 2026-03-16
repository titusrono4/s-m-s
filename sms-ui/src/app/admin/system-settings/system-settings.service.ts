import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SystemSettings {
  organizationId: string;
  enableNotifications: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

@Injectable({ providedIn: 'root' })
export class SystemSettingsService {
  private baseUrl = '/api/system-settings';
  constructor(private http: HttpClient) {}

  getSettings(orgId: string): Observable<SystemSettings> {
    return this.http.get<SystemSettings>(`${this.baseUrl}/${orgId}`);
  }

  updateSettings(orgId: string, update: Partial<SystemSettings>): Observable<SystemSettings> {
    return this.http.put<SystemSettings>(`${this.baseUrl}/${orgId}`, update);
  }
}
