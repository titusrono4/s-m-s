import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../shared/services/event.service';
import { AcademicYearService } from '../../shared/services/academic-year.service';
import { ThemeService } from '../../shared/services/theme.service';
import { PermissionService, SchoolPermission } from '../../shared/services/permission.service';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css'],
})
export class EventsComponent implements OnInit {
  darkMode = false;
  activeTab: 'events' | 'years' = 'events';
  loading = false;
  error = '';
  success = '';
  showModal = false;
  editingId: string | null = null;
  modalType: 'event' | 'year' = 'event';

  events: any[] = [];
  academicYears: any[] = [];

  eventTypes = ['academic', 'holiday', 'meeting', 'sports', 'exam', 'other'];
  filterEventType = '';

  eventForm: any = { title: '', description: '', eventType: 'academic', startDate: '', endDate: '', isAllDay: true };
  yearForm: any = { name: '', startDate: '', endDate: '', terms: [], isCurrent: false };

  Permission = SchoolPermission;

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
    this.loadEvents();
    this.loadYears();
  }

  loadEvents() {
    this.loading = true;
    this.eventService.getAll(this.filterEventType || undefined).subscribe({
      next: (data: any) => { this.events = data; this.loading = false; },
      error: () => { this.loading = false; this.error = 'Failed to load events'; },
    });
  }

  loadYears() {
    this.academicYearService.getAll().subscribe({
      next: (data: any) => { this.academicYears = data; },
      error: () => { this.error = 'Failed to load academic years'; },
    });
  }

  openEventModal(item?: any) {
    this.error = '';
    this.modalType = 'event';
    if (item) {
      this.editingId = item._id;
      this.eventForm = {
        title: item.title,
        description: item.description || '',
        eventType: item.eventType,
        startDate: item.startDate?.split('T')[0] || '',
        endDate: item.endDate?.split('T')[0] || '',
        isAllDay: item.isAllDay ?? true,
      };
    } else {
      this.editingId = null;
      this.eventForm = { title: '', description: '', eventType: 'academic', startDate: '', endDate: '', isAllDay: true };
    }
    this.showModal = true;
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
        terms: item.terms?.map((t: any) => ({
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

  addTerm() {
    this.yearForm.terms.push({ name: '', startDate: '', endDate: '' });
  }

  removeTerm(index: number) {
    this.yearForm.terms.splice(index, 1);
  }

  saveEvent() {
    const obs = this.editingId
      ? this.eventService.update(this.editingId, this.eventForm)
      : this.eventService.create(this.eventForm);
    obs.subscribe({
      next: () => {
        this.success = this.editingId ? 'Event updated!' : 'Event created!';
        this.closeModal();
        this.loadEvents();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => { this.error = err.error?.message || 'Failed to save event'; },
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
      error: (err: any) => { this.error = err.error?.message || 'Failed to save academic year'; },
    });
  }

  deleteEvent(id: string) {
    if (!confirm('Delete this event?')) return;
    this.eventService.delete(id).subscribe({
      next: () => { this.success = 'Event deleted!'; this.loadEvents(); setTimeout(() => (this.success = ''), 3000); },
      error: (err: any) => { this.error = err.error?.message || 'Failed to delete'; },
    });
  }

  deleteYear(id: string) {
    if (!confirm('Delete this academic year?')) return;
    this.academicYearService.delete(id).subscribe({
      next: () => { this.success = 'Academic year deleted!'; this.loadYears(); setTimeout(() => (this.success = ''), 3000); },
      error: (err: any) => { this.error = err.error?.message || 'Failed to delete'; },
    });
  }

  setCurrent(id: string) {
    this.academicYearService.setCurrent(id).subscribe({
      next: () => { this.success = 'Set as current year!'; this.loadYears(); setTimeout(() => (this.success = ''), 3000); },
      error: (err: any) => { this.error = err.error?.message || 'Failed to set current'; },
    });
  }

  getEventTypeClass(type: string): string {
    switch (type) {
      case 'academic': return 'bg-blue-100 text-blue-800';
      case 'holiday': return 'bg-green-100 text-green-800';
      case 'meeting': return 'bg-purple-100 text-purple-800';
      case 'sports': return 'bg-orange-100 text-orange-800';
      case 'exam': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}
