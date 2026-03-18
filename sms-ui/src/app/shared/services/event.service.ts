import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OrgContextService } from './org-context.service';
import {
  SchoolEvent,
  EventFilters,
  EventStats,
  EventsResponse,
  CreateEventDto,
  EventStatus,
} from '../models/event.model';

@Injectable({ providedIn: 'root' })
export class EventService {
  private get apiUrl(): string {
    return `${environment.apiUrl}${this.orgContext.getApiPrefix()}/events`;
  }

  constructor(private http: HttpClient, private orgContext: OrgContextService) {}

  // Core CRUD operations
  getAll(filters: EventFilters = {}): Observable<EventsResponse> {
    let params = new HttpParams();

    if (filters.eventType) {
      params = params.set('eventType', Array.isArray(filters.eventType) ? filters.eventType.join(',') : filters.eventType);
    }
    if (filters.status) {
      params = params.set('status', Array.isArray(filters.status) ? filters.status.join(',') : filters.status);
    }
    if (filters.dateFrom) params = params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params = params.set('dateTo', filters.dateTo);
    if (filters.academicYearId) params = params.set('academicYearId', filters.academicYearId);
    if (filters.term) params = params.set('term', filters.term);
    if (filters.visibility) params = params.set('visibility', filters.visibility);
    if (filters.priority) params = params.set('priority', filters.priority);
    if (filters.search) params = params.set('search', filters.search);
    if (filters.page) params = params.set('page', filters.page.toString());
    if (filters.limit) params = params.set('limit', filters.limit.toString());

    return this.http.get<EventsResponse>(this.apiUrl, { params });
  }

  getById(id: string): Observable<SchoolEvent> {
    return this.http.get<SchoolEvent>(`${this.apiUrl}/${id}`);
  }

  create(data: CreateEventDto): Observable<SchoolEvent | SchoolEvent[]> {
    return this.http.post<SchoolEvent | SchoolEvent[]>(this.apiUrl, data);
  }

  update(id: string, data: Partial<CreateEventDto>): Observable<SchoolEvent> {
    return this.http.put<SchoolEvent>(`${this.apiUrl}/${id}`, data);
  }

  updateStatus(id: string, status: EventStatus): Observable<SchoolEvent> {
    return this.http.patch<SchoolEvent>(`${this.apiUrl}/${id}/status`, { status });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  deleteRecurringSeries(parentEventId: string): Observable<{ deletedCount: number }> {
    return this.http.delete<{ deletedCount: number }>(`${this.apiUrl}/${parentEventId}/series`);
  }

  // Calendar endpoints
  getCalendarEvents(year: number, month: number): Observable<SchoolEvent[]> {
    const params = new HttpParams()
      .set('year', year.toString())
      .set('month', month.toString());
    return this.http.get<SchoolEvent[]>(`${this.apiUrl}/calendar`, { params });
  }

  getWeekEvents(weekStart: string): Observable<SchoolEvent[]> {
    const params = new HttpParams().set('weekStart', weekStart);
    return this.http.get<SchoolEvent[]>(`${this.apiUrl}/week`, { params });
  }

  getTodayEvents(): Observable<SchoolEvent[]> {
    return this.http.get<SchoolEvent[]>(`${this.apiUrl}/today`);
  }

  getUpcomingEvents(days = 30, limit = 10): Observable<SchoolEvent[]> {
    const params = new HttpParams()
      .set('days', days.toString())
      .set('limit', limit.toString());
    return this.http.get<SchoolEvent[]>(`${this.apiUrl}/upcoming`, { params });
  }

  // Context-specific queries
  getEventsByAcademicYear(academicYearId: string): Observable<SchoolEvent[]> {
    return this.http.get<SchoolEvent[]>(`${this.apiUrl}/academic-year/${academicYearId}`);
  }

  getEventsByClass(classId: string): Observable<SchoolEvent[]> {
    return this.http.get<SchoolEvent[]>(`${this.apiUrl}/class/${classId}`);
  }

  // Statistics
  getStats(): Observable<EventStats> {
    return this.http.get<EventStats>(`${this.apiUrl}/stats`);
  }

  // RSVP
  rsvp(eventId: string): Observable<SchoolEvent> {
    return this.http.post<SchoolEvent>(`${this.apiUrl}/${eventId}/rsvp`, {});
  }

  cancelRsvp(eventId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${eventId}/rsvp`);
  }

  getParticipants(eventId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${eventId}/participants`);
  }

  // Conflict detection
  checkConflicts(startDate: string, endDate: string, excludeEventId?: string): Observable<SchoolEvent[]> {
    return this.http.post<SchoolEvent[]>(`${this.apiUrl}/check-conflicts`, {
      startDate,
      endDate,
      excludeEventId,
    });
  }

  // Bulk operations
  bulkUpdateStatus(eventIds: string[], status: EventStatus): Observable<{ modifiedCount: number }> {
    return this.http.patch<{ modifiedCount: number }>(`${this.apiUrl}/bulk/status`, {
      eventIds,
      status,
    });
  }

  bulkDelete(eventIds: string[]): Observable<{ deletedCount: number }> {
    return this.http.delete<{ deletedCount: number }>(`${this.apiUrl}/bulk`, {
      body: { eventIds },
    });
  }
}
