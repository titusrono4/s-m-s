import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OrgContextService } from '../../shared/services/org-context.service';

export interface PaymentMethod {
  name: string;
  enabled: boolean;
  accountNumber: string;
  accountName: string;
  bankName: string;
  paybillNumber: string;
  instructions: string;
}

export interface SystemSettings {
  organizationId?: string;
  branchId?: string;

  // School Details
  schoolName: string;
  schoolMotto: string;
  schoolEmail: string;
  schoolPhone: string;
  schoolAddress: string;
  schoolWebsite: string;
  schoolLogo: string;
  postalCode: string;
  county: string;
  country: string;

  // General Settings
  language: string;
  timezone: string;
  dateFormat: string;
  currency: string;
  academicYearStart: string;
  termsPerYear: number;
  enableNotifications: boolean;

  // Payment Methods
  paymentMethods: PaymentMethod[];
}

@Injectable({ providedIn: 'root' })
export class SystemSettingsService {
  constructor(
    private http: HttpClient,
    private orgContext: OrgContextService,
  ) {}

  private get apiUrl(): string {
    return `${environment.apiUrl}${this.orgContext.getApiPrefix()}/settings`;
  }

  getSettings(): Observable<SystemSettings> {
    return this.http.get<SystemSettings>(this.apiUrl);
  }

  updateSettings(update: Partial<SystemSettings>): Observable<SystemSettings> {
    return this.http.put<SystemSettings>(this.apiUrl, update);
  }
}
