import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DisciplineService } from '../../shared/services/discipline.service';
import { ClassService } from '../../shared/services/class.service';
import { StudentService } from '../../shared/services/student.service';
import { ThemeService } from '../../shared/services/theme.service';
import { PermissionService, SchoolPermission } from '../../shared/services/permission.service';

@Component({
  selector: 'app-discipline',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './discipline.component.html',
  styleUrls: ['./discipline.component.css'],
})
export class DisciplineComponent implements OnInit {
  darkMode = false;
  loading = false;
  error = '';
  success = '';
  showModal = false;
  editingId: string | null = null;

  incidents: any[] = [];
  classes: any[] = [];
  students: any[] = [];

  filterClassId = '';
  filterType = '';
  filterSeverity = '';
  filterResolved = '';

  incidentTypes = ['tardiness', 'truancy', 'fighting', 'bullying', 'cheating', 'vandalism', 'insubordination', 'dress_code', 'other'];
  severities = ['minor', 'moderate', 'major', 'critical'];
  actions = ['verbal_warning', 'written_warning', 'detention', 'suspension', 'expulsion', 'parent_meeting', 'counseling', 'other'];

  form: any = {
    studentId: '', classId: '', incidentDate: '', incidentType: 'other',
    description: '', severity: 'minor', actionTaken: 'verbal_warning',
    actionDetails: '', parentNotified: false, resolved: false,
  };

  Permission = SchoolPermission;

  constructor(
    private disciplineService: DisciplineService,
    private classService: ClassService,
    private studentService: StudentService,
    private themeService: ThemeService,
    private permissionService: PermissionService,
  ) {}

  hasPermission(permission: SchoolPermission): boolean {
    return this.permissionService.hasPermission(permission);
  }

  ngOnInit() {
    this.themeService.darkMode$.subscribe((d: boolean) => (this.darkMode = d));
    this.loadIncidents();
    this.classService.getAll().subscribe({ next: (c: any) => (this.classes = c) });
  }

  loadIncidents() {
    this.loading = true;
    this.disciplineService.getAll(
      this.filterClassId || undefined,
      undefined,
      this.filterType || undefined,
      this.filterSeverity || undefined,
      this.filterResolved || undefined
    ).subscribe({
      next: (data: any) => { this.incidents = data; this.loading = false; },
      error: () => { this.loading = false; this.error = 'Failed to load incidents'; },
    });
  }

  onClassChange() {
    if (this.form.classId) {
      this.studentService.getByClass(this.form.classId).subscribe({
        next: (data: any) => { this.students = data; },
      });
    } else {
      this.students = [];
    }
  }

  openModal(item?: any) {
    this.error = '';
    if (item) {
      this.editingId = item._id;
      this.form = {
        studentId: item.studentId?._id || item.studentId,
        classId: item.classId?._id || item.classId,
        incidentDate: item.incidentDate?.split('T')[0] || '',
        incidentType: item.incidentType,
        description: item.description,
        severity: item.severity,
        actionTaken: item.actionTaken,
        actionDetails: item.actionDetails || '',
        parentNotified: item.parentNotified,
        resolved: item.resolved,
      };
      this.onClassChange();
    } else {
      this.editingId = null;
      this.form = {
        studentId: '', classId: '', incidentDate: new Date().toISOString().split('T')[0],
        incidentType: 'other', description: '', severity: 'minor', actionTaken: 'verbal_warning',
        actionDetails: '', parentNotified: false, resolved: false,
      };
      this.students = [];
    }
    this.showModal = true;
  }

  closeModal() { this.showModal = false; this.editingId = null; }

  save() {
    const obs = this.editingId
      ? this.disciplineService.update(this.editingId, this.form)
      : this.disciplineService.create(this.form);
    obs.subscribe({
      next: () => {
        this.success = this.editingId ? 'Incident updated!' : 'Incident recorded!';
        this.closeModal();
        this.loadIncidents();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => { this.error = err.error?.message || 'Failed to save'; },
    });
  }

  deleteIncident(id: string) {
    if (!confirm('Delete this incident?')) return;
    this.disciplineService.delete(id).subscribe({
      next: () => { this.success = 'Incident deleted!'; this.loadIncidents(); setTimeout(() => (this.success = ''), 3000); },
      error: (err: any) => { this.error = err.error?.message || 'Failed to delete'; },
    });
  }

  getSeverityClass(severity: string): string {
    switch (severity) {
      case 'minor': return 'bg-yellow-100 text-yellow-800';
      case 'moderate': return 'bg-orange-100 text-orange-800';
      case 'major': return 'bg-red-100 text-red-800';
      case 'critical': return 'bg-red-200 text-red-900';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}
