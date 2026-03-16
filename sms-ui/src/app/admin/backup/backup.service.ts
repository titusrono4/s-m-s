import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BackupService {
  private baseUrl = '/api/backup';
  constructor(private http: HttpClient) {}

  downloadBackup(): Observable<Blob> {
    return this.http.get(this.baseUrl, { responseType: 'blob' });
  }
}
