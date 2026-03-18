import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AttendanceService } from '../../shared/services/attendance.service';
import { ClassService } from '../../shared/services/class.service';
import { StudentService } from '../../shared/services/student.service';
import { ThemeService } from '../../shared/services/theme.service';
import { PermissionService, SchoolPermission } from '../../shared/services/permission.service';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.css'],
})
export class AttendanceComponent implements OnInit {
  darkMode = false;
  activeTab: 'take' | 'records' | 'stats' = 'take';
  loading = false;
  error = '';
  success = '';

  classes: any[] = [];
  students: any[] = [];
  records: any[] = [];
  summary: any = null;

  // Take attendance form
  selectedClassId = '';
  selectedDate = new Date().toISOString().split('T')[0];
  attendanceRecords: { studentId: string; status: string; remarks: string }[] = [];

  // Filters
  filterClassId = '';
  filterDateFrom = '';
  filterDateTo = '';
  statsClassId = '';

  Permission = SchoolPermission;

  constructor(
    private attendanceService: AttendanceService,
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
    this.classService.getAll().subscribe({ next: (c: any) => (this.classes = c) });
  }

  onClassSelect() {
    if (!this.selectedClassId) {
      this.students = [];
      this.attendanceRecords = [];
      return;
    }
    this.loading = true;
    this.studentService.getByClass(this.selectedClassId).subscribe({
      next: (students: any) => {
        this.students = students;
        this.attendanceRecords = students.map((s: any) => ({
          studentId: s._id,
          status: 'present',
          remarks: '',
        }));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Failed to load students';
      },
    });
  }

  setAllStatus(status: string) {
    this.attendanceRecords.forEach((r) => (r.status = status));
  }

  submitAttendance() {
    if (!this.selectedClassId || !this.selectedDate) {
      this.error = 'Please select class and date';
      return;
    }
    this.loading = true;
    this.attendanceService
      .takeAttendance({
        classId: this.selectedClassId,
        date: this.selectedDate,
        records: this.attendanceRecords,
      })
      .subscribe({
        next: () => {
          this.success = 'Attendance saved successfully!';
          this.loading = false;
          setTimeout(() => (this.success = ''), 3000);
        },
        error: (err: any) => {
          this.error = err.error?.message || 'Failed to save attendance';
          this.loading = false;
        },
      });
  }

  loadRecords() {
    this.loading = true;
    this.attendanceService
      .getAll(this.filterClassId || undefined, undefined, this.filterDateFrom || undefined, this.filterDateTo || undefined)
      .subscribe({
        next: (data: any) => {
          this.records = data;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = 'Failed to load records';
        },
      });
  }

  loadStats() {
    if (!this.statsClassId) {
      this.summary = null;
      return;
    }
    this.loading = true;
    this.attendanceService.getClassSummary(this.statsClassId).subscribe({
      next: (data: any) => {
        this.summary = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Failed to load statistics';
      },
    });
  }

  getStudentName(studentId: string): string {
    const student = this.students.find((s) => s._id === studentId);
    return student ? `${student.firstName} ${student.lastName}` : '';
  }

  countByStatus(records: any[], status: string): number {
    return records.filter((r: any) => r.status === status).length;
  }
}
