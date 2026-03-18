import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LeaveService } from '../../shared/services/leave.service';
import { StudentService } from '../../shared/services/student.service';
import { StaffService } from '../../shared/services/staff.service';
import { ThemeService } from '../../shared/services/theme.service';
import { PermissionService, SchoolPermission } from '../../shared/services/permission.service';

@Component({
  selector: 'app-leave',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './leave.component.html',
  styleUrls: ['./leave.component.css'],
})
export class LeaveComponent implements OnInit {
  darkMode = false;
  loading = false;
  error = '';
  success = '';
  showModal = false;
  editingId: string | null = null;

  leaves: any[] = [];
  students: any[] = [];
  staff: any[] = [];
  applicants: any[] = [];

  filterType = '';
  filterStatus = '';

  leaveTypes = ['sick', 'personal', 'family', 'maternity', 'paternity', 'study', 'other'];
  statuses = ['pending', 'approved', 'rejected'];

  form: any = {
    applicantType: 'student',
    applicantId: '',
    leaveType: 'sick',
    startDate: '',
    endDate: '',
    reason: '',
  };

  Permission = SchoolPermission;

  constructor(
    private leaveService: LeaveService,
    private studentService: StudentService,
    private staffService: StaffService,
    private themeService: ThemeService,
    private permissionService: PermissionService,
  ) {}

  hasPermission(permission: SchoolPermission): boolean {
    return this.permissionService.hasPermission(permission);
  }

  ngOnInit() {
    this.themeService.darkMode$.subscribe((d: boolean) => (this.darkMode = d));
    this.loadLeaves();
    this.studentService.getAll().subscribe({ next: (data: any) => (this.students = data) });
    this.staffService.getAll().subscribe({ next: (data: any) => (this.staff = data) });
  }

  loadLeaves() {
    this.loading = true;
    this.leaveService.getAll(this.filterType || undefined, this.filterStatus || undefined).subscribe({
      next: (data: any) => { this.leaves = data; this.loading = false; },
      error: () => { this.loading = false; this.error = 'Failed to load leave applications'; },
    });
  }

  onApplicantTypeChange() {
    this.form.applicantId = '';
    this.applicants = this.form.applicantType === 'student' ? this.students : this.staff;
  }

  openModal(item?: any) {
    this.error = '';
    if (item) {
      this.editingId = item._id;
      this.form = {
        applicantType: item.applicantType,
        applicantId: item.applicantId,
        leaveType: item.leaveType,
        startDate: item.startDate?.split('T')[0] || '',
        endDate: item.endDate?.split('T')[0] || '',
        reason: item.reason,
      };
      this.applicants = item.applicantType === 'student' ? this.students : this.staff;
    } else {
      this.editingId = null;
      this.form = { applicantType: 'student', applicantId: '', leaveType: 'sick', startDate: '', endDate: '', reason: '' };
      this.applicants = this.students;
    }
    this.showModal = true;
  }

  closeModal() { this.showModal = false; this.editingId = null; }

  save() {
    const obs = this.editingId
      ? this.leaveService.update(this.editingId, this.form)
      : this.leaveService.create(this.form);
    obs.subscribe({
      next: () => {
        this.success = this.editingId ? 'Leave application updated!' : 'Leave application submitted!';
        this.closeModal();
        this.loadLeaves();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => { this.error = err.error?.message || 'Failed to save'; },
    });
  }

  processLeave(id: string, status: 'approved' | 'rejected') {
    const comment = status === 'rejected' ? prompt('Reason for rejection (optional):') || '' : '';
    this.leaveService.process(id, status, comment).subscribe({
      next: () => {
        this.success = `Leave ${status}!`;
        this.loadLeaves();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => { this.error = err.error?.message || 'Failed to process'; },
    });
  }

  deleteLeave(id: string) {
    if (!confirm('Delete this leave application?')) return;
    this.leaveService.delete(id).subscribe({
      next: () => { this.success = 'Leave application deleted!'; this.loadLeaves(); setTimeout(() => (this.success = ''), 3000); },
      error: (err: any) => { this.error = err.error?.message || 'Failed to delete'; },
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getApplicantName(leave: any): string {
    const applicant = leave.applicantType === 'student'
      ? this.students.find(s => s._id === leave.applicantId)
      : this.staff.find(s => s._id === leave.applicantId);
    if (!applicant) return leave.applicantId;
    return leave.applicantType === 'student'
      ? `${applicant.firstName} ${applicant.lastName}`
      : `${applicant.firstName} ${applicant.lastName}`;
  }
}
