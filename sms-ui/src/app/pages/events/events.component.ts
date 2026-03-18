import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../shared/services/event.service';
import { AcademicYearService } from '../../shared/services/academic-year.service';
import { ThemeService } from '../../shared/services/theme.service';
import { PermissionService, SchoolPermission } from '../../shared/services/permission.service';
import {
  SchoolEvent,
  EventType,
  EventStatus,
  EventVisibility,
  TargetAudience,
  RecurrencePattern,
  EventStats,
  EventFilters,
  CalendarDay,
  CalendarWeek,
  CreateEventDto,
} from '../../shared/models/event.model';

type ViewMode = 'calendar' | 'list' | 'upcoming';
type ActiveTab = 'events' | 'years';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css'],
})
export class EventsComponent implements OnInit {
  darkMode = false;
  activeTab: ActiveTab = 'events';
  viewMode: ViewMode = 'calendar';
  loading = false;
  error = '';
  success = '';
  showModal = false;
  showEventDetail = false;
  editingId: string | null = null;
  modalType: 'event' | 'year' = 'event';

  events: SchoolEvent[] = [];
  upcomingEvents: SchoolEvent[] = [];
  todayEvents: SchoolEvent[] = [];
  academicYears: any[] = [];
  stats: EventStats | null = null;
  selectedEvent: SchoolEvent | null = null;

  // Calendar state
  currentDate = new Date();
  calendarWeeks: CalendarWeek[] = [];
  selectedDate: Date | null = null;

  // Filters
  filters: EventFilters = {};
  searchQuery = '';

  // Pagination
  currentPage = 1;
  totalPages = 1;
  totalEvents = 0;

  // Enums for template
  eventTypes = Object.values(EventType);
  eventStatuses = Object.values(EventStatus);
  eventVisibilities = Object.values(EventVisibility);
  targetAudiences = Object.values(TargetAudience);
  recurrencePatterns = Object.values(RecurrencePattern);
  priorities: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high'];

  Permission = SchoolPermission;

  // Forms
  eventForm: CreateEventDto = this.getEmptyEventForm();
  yearForm: any = { name: '', startDate: '', endDate: '', terms: [], isCurrent: false };

  // Location toggle
  showLocationFields = false;
  showRecurrenceFields = false;

  constructor(
    private eventService: EventService,
    private academicYearService: AcademicYearService,
    private themeService: ThemeService,
    private permissionService: PermissionService,
  ) {}

  hasPermission(permission: SchoolPermission): boolean {
    return this.permissionService.hasPermission(permission);
  }

  ngOnInit() {
    this.themeService.darkMode$.subscribe((d: boolean) => (this.darkMode = d));
    this.loadStats();
    this.loadUpcomingEvents();
    this.loadTodayEvents();
    this.loadCalendarEvents();
    this.loadYears();
  }

  getEmptyEventForm(): CreateEventDto {
    return {
      title: '',
      description: '',
      eventType: EventType.Academic,
      status: EventStatus.Scheduled,
      visibility: EventVisibility.Public,
      startDate: '',
      endDate: '',
      isAllDay: true,
      startTime: '',
      endTime: '',
      academicYearId: '',
      term: '',
      location: { name: '', address: '', room: '', isOnline: false, meetingLink: '' },
      targetAudiences: [TargetAudience.All],
      recurrence: { pattern: RecurrencePattern.None },
      attachments: [],
      reminders: [],
      color: '#3B82F6',
      priority: 'medium',
      internalNotes: '',
      requiresRsvp: false,
      maxParticipants: undefined,
    };
  }

  // Data loading
  loadStats() {
    this.eventService.getStats().subscribe({
      next: (stats) => (this.stats = stats),
      error: () => {},
    });
  }

  loadUpcomingEvents() {
    this.eventService.getUpcomingEvents(30, 5).subscribe({
      next: (events) => (this.upcomingEvents = events),
      error: () => {},
    });
  }

  loadTodayEvents() {
    this.eventService.getTodayEvents().subscribe({
      next: (events) => (this.todayEvents = events),
      error: () => {},
    });
  }

  loadEvents() {
    this.loading = true;
    const filters: EventFilters = {
      ...this.filters,
      search: this.searchQuery || undefined,
      page: this.currentPage,
      limit: 20,
    };

    this.eventService.getAll(filters).subscribe({
      next: (response) => {
        this.events = response.events;
        this.totalPages = response.totalPages;
        this.totalEvents = response.total;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Failed to load events';
      },
    });
  }

  loadCalendarEvents() {
    this.loading = true;
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth() + 1;

    this.eventService.getCalendarEvents(year, month).subscribe({
      next: (events) => {
        this.events = events;
        this.generateCalendar();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Failed to load calendar events';
      },
    });
  }

  loadYears() {
    this.academicYearService.getAll().subscribe({
      next: (data: any) => (this.academicYears = data),
      error: () => (this.error = 'Failed to load academic years'),
    });
  }

  // Calendar generation
  generateCalendar() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    this.calendarWeeks = [];
    let currentWeek: CalendarDay[] = [];

    const firstDayWeekday = firstDayOfMonth.getDay();
    for (let i = firstDayWeekday - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      currentWeek.push(this.createCalendarDay(date, false, today));
    }

    for (let day = 1; day <= lastDayOfMonth.getDate(); day++) {
      const date = new Date(year, month, day);
      currentWeek.push(this.createCalendarDay(date, true, today));

      if (currentWeek.length === 7) {
        this.calendarWeeks.push({ days: currentWeek });
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      let nextMonthDay = 1;
      while (currentWeek.length < 7) {
        const date = new Date(year, month + 1, nextMonthDay++);
        currentWeek.push(this.createCalendarDay(date, false, today));
      }
      this.calendarWeeks.push({ days: currentWeek });
    }
  }

  createCalendarDay(date: Date, isCurrentMonth: boolean, today: Date): CalendarDay {
    const dayEvents = this.events.filter((event) => {
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      eventStart.setHours(0, 0, 0, 0);
      eventEnd.setHours(23, 59, 59, 999);
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      return dayStart >= eventStart && dayStart <= eventEnd;
    });

    return {
      date,
      dayNumber: date.getDate(),
      isCurrentMonth,
      isToday: date.getTime() === today.getTime(),
      events: dayEvents,
    };
  }

  // Calendar navigation
  previousMonth() {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
    this.loadCalendarEvents();
  }

  nextMonth() {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1);
    this.loadCalendarEvents();
  }

  goToToday() {
    this.currentDate = new Date();
    this.loadCalendarEvents();
  }

  get currentMonthYear(): string {
    return this.currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  // View mode switching
  switchView(mode: ViewMode) {
    this.viewMode = mode;
    if (mode === 'calendar') {
      this.loadCalendarEvents();
    } else if (mode === 'list') {
      this.loadEvents();
    } else if (mode === 'upcoming') {
      this.loadUpcomingEvents();
    }
  }

  // Event modals
  openEventModal(item?: SchoolEvent) {
    this.error = '';
    this.modalType = 'event';
    if (item) {
      this.editingId = item._id;
      this.eventForm = {
        title: item.title,
        description: item.description || '',
        eventType: item.eventType,
        status: item.status,
        visibility: item.visibility,
        startDate: item.startDate?.split('T')[0] || '',
        endDate: item.endDate?.split('T')[0] || '',
        isAllDay: item.isAllDay ?? true,
        startTime: item.startTime || '',
        endTime: item.endTime || '',
        academicYearId: item.academicYearId || '',
        term: item.term || '',
        location: item.location || { name: '', address: '', room: '', isOnline: false, meetingLink: '' },
        targetAudiences: item.targetAudiences || [TargetAudience.All],
        recurrence: item.recurrence || { pattern: RecurrencePattern.None },
        attachments: item.attachments || [],
        reminders: item.reminders || [],
        color: item.color || '#3B82F6',
        priority: item.priority || 'medium',
        internalNotes: item.internalNotes || '',
        requiresRsvp: item.requiresRsvp || false,
        maxParticipants: item.maxParticipants,
      };
      this.showLocationFields = !!(item.location?.name || item.location?.address);
      this.showRecurrenceFields = item.recurrence?.pattern !== RecurrencePattern.None;
    } else {
      this.editingId = null;
      this.eventForm = this.getEmptyEventForm();
      this.showLocationFields = false;
      this.showRecurrenceFields = false;
    }
    this.showModal = true;
  }

  openEventDetail(event: SchoolEvent) {
    this.selectedEvent = event;
    this.showEventDetail = true;
  }

  closeEventDetail() {
    this.showEventDetail = false;
    this.selectedEvent = null;
  }

  openYearModal(item?: any) {
    this.error = '';
    this.modalType = 'year';
    if (item) {
      this.editingId = item._id;
      this.yearForm = {
        name: item.name,
        startDate: item.startDate?.split('T')[0] || '',
        endDate: item.endDate?.split('T')[0] || '',
        terms:
          item.terms?.map((t: any) => ({
            name: t.name,
            startDate: t.startDate?.split('T')[0] || '',
            endDate: t.endDate?.split('T')[0] || '',
          })) || [],
        isCurrent: item.isCurrent,
      };
    } else {
      this.editingId = null;
      this.yearForm = { name: '', startDate: '', endDate: '', terms: [], isCurrent: false };
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingId = null;
  }

  // Terms management
  addTerm() {
    this.yearForm.terms.push({ name: '', startDate: '', endDate: '' });
  }

  removeTerm(index: number) {
    this.yearForm.terms.splice(index, 1);
  }

  // Save operations
  saveEvent() {
    const formData = { ...this.eventForm };

    if (!formData.academicYearId) delete formData.academicYearId;
    if (!formData.term) delete formData.term;
    if (!this.showLocationFields) delete formData.location;
    if (!this.showRecurrenceFields || formData.recurrence?.pattern === RecurrencePattern.None) {
      delete formData.recurrence;
    }

    const obs = this.editingId
      ? this.eventService.update(this.editingId, formData)
      : this.eventService.create(formData);

    obs.subscribe({
      next: () => {
        this.success = this.editingId ? 'Event updated!' : 'Event created!';
        this.closeModal();
        this.refreshData();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => (this.error = err.error?.message || 'Failed to save event'),
    });
  }

  saveYear() {
    const obs = this.editingId
      ? this.academicYearService.update(this.editingId, this.yearForm)
      : this.academicYearService.create(this.yearForm);
    obs.subscribe({
      next: () => {
        this.success = this.editingId ? 'Academic year updated!' : 'Academic year created!';
        this.closeModal();
        this.loadYears();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => (this.error = err.error?.message || 'Failed to save academic year'),
    });
  }

  // Delete operations
  deleteEvent(id: string) {
    if (!confirm('Delete this event?')) return;
    this.eventService.delete(id).subscribe({
      next: () => {
        this.success = 'Event deleted!';
        this.refreshData();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => (this.error = err.error?.message || 'Failed to delete'),
    });
  }

  deleteYear(id: string) {
    if (!confirm('Delete this academic year?')) return;
    this.academicYearService.delete(id).subscribe({
      next: () => {
        this.success = 'Academic year deleted!';
        this.loadYears();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => (this.error = err.error?.message || 'Failed to delete'),
    });
  }

  // Status updates
  updateEventStatus(event: SchoolEvent, status: EventStatus) {
    this.eventService.updateStatus(event._id, status).subscribe({
      next: () => {
        this.success = 'Status updated!';
        this.refreshData();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => (this.error = err.error?.message || 'Failed to update status'),
    });
  }

  setCurrent(id: string) {
    this.academicYearService.setCurrent(id).subscribe({
      next: () => {
        this.success = 'Set as current year!';
        this.loadYears();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => (this.error = err.error?.message || 'Failed to set current'),
    });
  }

  // RSVP
  rsvpEvent(event: SchoolEvent) {
    this.eventService.rsvp(event._id).subscribe({
      next: () => {
        this.success = 'RSVP confirmed!';
        this.refreshData();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => (this.error = err.error?.message || 'Failed to RSVP'),
    });
  }

  // Refresh all data
  refreshData() {
    this.loadStats();
    this.loadUpcomingEvents();
    this.loadTodayEvents();
    if (this.viewMode === 'calendar') {
      this.loadCalendarEvents();
    } else {
      this.loadEvents();
    }
  }

  // Filtering
  applyFilters() {
    this.currentPage = 1;
    if (this.viewMode === 'list') {
      this.loadEvents();
    }
  }

  clearFilters() {
    this.filters = {};
    this.searchQuery = '';
    this.currentPage = 1;
    this.loadEvents();
  }

  // Pagination
  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadEvents();
    }
  }

  // Day click handler
  onDayClick(day: CalendarDay) {
    this.selectedDate = day.date;
    if (day.events.length === 1) {
      this.openEventDetail(day.events[0]);
    } else if (day.events.length === 0 && this.hasPermission(this.Permission.CREATE_EVENT)) {
      const dateStr = day.date.toISOString().split('T')[0];
      this.eventForm = this.getEmptyEventForm();
      this.eventForm.startDate = dateStr;
      this.eventForm.endDate = dateStr;
      this.openEventModal();
    }
  }

  // Styling helpers
  getEventTypeClass(type: string): string {
    const classes: Record<string, string> = {
      academic: 'bg-blue-100 text-blue-800',
      holiday: 'bg-green-100 text-green-800',
      meeting: 'bg-purple-100 text-purple-800',
      sports: 'bg-orange-100 text-orange-800',
      exam: 'bg-red-100 text-red-800',
      cultural: 'bg-pink-100 text-pink-800',
      parent_meeting: 'bg-teal-100 text-teal-800',
      staff_meeting: 'bg-indigo-100 text-indigo-800',
      workshop: 'bg-cyan-100 text-cyan-800',
      field_trip: 'bg-amber-100 text-amber-800',
      other: 'bg-gray-100 text-gray-800',
    };
    return classes[type] || classes['other'];
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      scheduled: 'bg-blue-100 text-blue-800',
      ongoing: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
      postponed: 'bg-yellow-100 text-yellow-800',
    };
    return classes[status] || classes['scheduled'];
  }

  getPriorityClass(priority: string): string {
    const classes: Record<string, string> = {
      low: 'bg-gray-100 text-gray-600',
      medium: 'bg-yellow-100 text-yellow-700',
      high: 'bg-red-100 text-red-700',
    };
    return classes[priority] || classes['medium'];
  }

  getEventColor(event: SchoolEvent): string {
    if (event.color) return event.color;
    const colors: Record<string, string> = {
      academic: '#3B82F6',
      holiday: '#10B981',
      meeting: '#8B5CF6',
      sports: '#F97316',
      exam: '#EF4444',
      cultural: '#EC4899',
      parent_meeting: '#14B8A6',
      staff_meeting: '#6366F1',
      workshop: '#06B6D4',
      field_trip: '#F59E0B',
      other: '#6B7280',
    };
    return colors[event.eventType] || colors['other'];
  }

  formatEventType(type: string): string {
    return type.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  }

  // Audience toggle
  toggleAudience(audience: TargetAudience) {
    const current = this.eventForm.targetAudiences || [];
    const index = current.indexOf(audience);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(audience);
    }
    this.eventForm.targetAudiences = current;
  }

  isAudienceSelected(audience: TargetAudience): boolean {
    return this.eventForm.targetAudiences?.includes(audience) || false;
  }
}
