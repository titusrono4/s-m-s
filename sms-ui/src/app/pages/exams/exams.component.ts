import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExamService } from '../../shared/services/exam.service';
import { ClassService } from '../../shared/services/class.service';
import { SubjectService } from '../../shared/services/subject.service';
import { ThemeService } from '../../shared/services/theme.service';
import { PermissionService, SchoolPermission } from '../../shared/services/permission.service';

@Component({
  selector: 'app-exams',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './exams.component.html',
  styleUrls: ['./exams.component.css'],
})
export class ExamsComponent implements OnInit {
  darkMode = false;
  loading = false;
  error = '';
  success = '';
  showModal = false;
  editingId: string | null = null;

  exams: any[] = [];
  classes: any[] = [];
  subjects: any[] = [];

  filterYear = '';
  filterTerm = '';
  filterStatus = '';

  terms = ['Term 1', 'Term 2', 'Term 3'];
  examTypes = ['CAT 1', 'CAT 2', 'Mid-Term', 'End-Term', 'Final'];
  statuses = ['scheduled', 'in_progress', 'completed', 'cancelled'];

  form: any = {
    name: '',
    academicYear: new Date().getFullYear().toString(),
    term: 'Term 1',
    examType: 'Mid-Term',
    startDate: '',
    endDate: '',
    schedule: [],
  };

  Permission = SchoolPermission;

  constructor(
    private examService: ExamService,
    private classService: ClassService,
    private subjectService: SubjectService,
    private themeService: ThemeService,
    private permissionService: PermissionService,
  ) {}

  hasPermission(permission: SchoolPermission): boolean {
    return this.permissionService.hasPermission(permission);
  }

  ngOnInit() {
    this.themeService.darkMode$.subscribe((d: boolean) => (this.darkMode = d));
    this.loadExams();
    this.classService.getAll().subscribe({ next: (c: any) => (this.classes = c) });
    this.subjectService.getAll().subscribe({ next: (s: any) => (this.subjects = s) });
  }

  loadExams() {
    this.loading = true;
    this.examService.getAll(this.filterYear || undefined, this.filterTerm || undefined, this.filterStatus || undefined).subscribe({
      next: (data: any) => {
        this.exams = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Failed to load exams';
      },
    });
  }

  openModal(item?: any) {
    this.error = '';
    if (item) {
      this.editingId = item._id;
      this.form = {
        name: item.name,
        academicYear: item.academicYear,
        term: item.term,
        examType: item.examType,
        startDate: item.startDate?.split('T')[0] || '',
        endDate: item.endDate?.split('T')[0] || '',
        schedule: item.schedule?.map((s: any) => ({
          date: s.date?.split('T')[0] || '',
          startTime: s.startTime,
          endTime: s.endTime,
          subjectId: s.subjectId?._id || s.subjectId,
          classId: s.classId?._id || s.classId,
          room: s.room || '',
        })) || [],
      };
    } else {
      this.editingId = null;
      this.form = {
        name: '',
        academicYear: new Date().getFullYear().toString(),
        term: 'Term 1',
        examType: 'Mid-Term',
        startDate: '',
        endDate: '',
        schedule: [],
      };
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingId = null;
  }

  addScheduleEntry() {
    this.form.schedule.push({ date: '', startTime: '', endTime: '', subjectId: '', classId: '', room: '' });
  }

  removeScheduleEntry(index: number) {
    this.form.schedule.splice(index, 1);
  }

  save() {
    const data: any = { ...this.form };
    const obs = this.editingId ? this.examService.update(this.editingId, data) : this.examService.create(data);
    obs.subscribe({
      next: () => {
        this.success = this.editingId ? 'Exam updated!' : 'Exam created!';
        this.closeModal();
        this.loadExams();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Failed to save';
      },
    });
  }

  updateStatus(id: string, status: string) {
    this.examService.updateStatus(id, status).subscribe({
      next: () => {
        this.success = 'Status updated!';
        this.loadExams();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Failed to update status';
      },
    });
  }

  deleteExam(id: string) {
    if (!confirm('Delete this exam?')) return;
    this.examService.delete(id).subscribe({
      next: () => {
        this.success = 'Exam deleted!';
        this.loadExams();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Failed to delete';
      },
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}
