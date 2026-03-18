import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OrgContextService } from '../../shared/services/org-context.service';

export interface Notification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: 'system' | 'academic' | 'attendance' | 'payment' | 'discipline' | 'leave' | 'exam' | 'staff' | 'event' | 'approval';
  read: boolean;
  readAt?: string;
  link?: string;
  createdAt: string;
}

export interface NotificationResponse {
  notifications: Notification[];
  total: number;
  unreadCount: number;
  page: number;
  limit: number;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private _unreadCount$ = new BehaviorSubject<number>(0);
  unreadCount$ = this._unreadCount$.asObservable();

  constructor(
    private http: HttpClient,
    private orgContext: OrgContextService,
  ) {}

  private get apiUrl(): string {
    return `${environment.apiUrl}${this.orgContext.getApiPrefix()}/notifications`;
  }

  getAll(params?: { category?: string; read?: string; page?: number; limit?: number }): Observable<NotificationResponse> {
    const queryParts: string[] = [];
    if (params?.category) queryParts.push(`category=${params.category}`);
    if (params?.read !== undefined && params.read !== '') queryParts.push(`read=${params.read}`);
    if (params?.page) queryParts.push(`page=${params.page}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);
    const qs = queryParts.length ? `?${queryParts.join('&')}` : '';
    return this.http.get<NotificationResponse>(`${this.apiUrl}${qs}`).pipe(
      tap(res => this._unreadCount$.next(res.unreadCount)),
    );
  }

  getRecent(limit = 5): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.apiUrl}/recent?limit=${limit}`);
  }

  getUnreadCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${this.apiUrl}/unread-count`).pipe(
      tap(res => this._unreadCount$.next(res.count)),
    );
  }

  markAsRead(id: string): Observable<Notification> {
    return this.http.patch<Notification>(`${this.apiUrl}/${id}/read`, {}).pipe(
      tap(() => {
        const current = this._unreadCount$.value;
        if (current > 0) this._unreadCount$.next(current - 1);
      }),
    );
  }

  markAllAsRead(): Observable<{ success: boolean }> {
    return this.http.patch<{ success: boolean }>(`${this.apiUrl}/mark-all-read`, {}).pipe(
      tap(() => this._unreadCount$.next(0)),
    );
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  deleteAllRead(): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(this.apiUrl);
  }

  refreshUnreadCount() {
    this.getUnreadCount().subscribe();
  }
}
