import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OrgContextService } from '../../shared/services/org-context.service';

@Injectable({ providedIn: 'root' })
export class BackupService {
  constructor(
    private http: HttpClient,
    private orgContext: OrgContextService,
  ) {}

  private get apiUrl(): string {
    return `${environment.apiUrl}${this.orgContext.getApiPrefix()}/backup`;
  }

  downloadBackup(): Observable<Blob> {
    return this.http.get(this.apiUrl, { responseType: 'blob' });
  }
}
