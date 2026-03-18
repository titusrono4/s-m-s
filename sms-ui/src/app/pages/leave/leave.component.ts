import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LeaveService } from '../../shared/services/leave.service';
import { StudentService } from '../../shared/services/student.service';
import { StaffService } from '../../shared/services/staff.service';
import { ThemeService } from '../../shared/services/theme.service';
import { PermissionService, SchoolPermission } from '../../shared/services/permission.service';

interface LeaveApplication {
  _id: string;
  applicantType: 'student' | 'staff';
  applicantId: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approverComment?: string;
  createdAt?: string;
}

interface LeaveStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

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
  showProcessModal = false;
  showViewModal = false;
  editingId: string | null = null;

  leaves: LeaveApplication[] = [];
  filteredLeaves: LeaveApplication[] = [];
  students: any[] = [];
  staff: any[] = [];
  applicants: any[] = [];

  // Filters
  filterType = '';
  filterStatus = '';
  filterLeaveType = '';
  filterDateFrom = '';
  filterDateTo = '';
  searchQuery = '';

  // Stats
  stats: LeaveStats = { total: 0, pending: 0, approved: 0, rejected: 0 };

  leaveTypes = [
    { value: 'sick', label: 'Sick Leave', icon: 'S' },
    { value: 'personal', label: 'Personal Leave', icon: 'P' },
    { value: 'family', label: 'Family Emergency', icon: 'F' },
    { value: 'maternity', label: 'Maternity Leave', icon: 'M' },
    { value: 'paternity', label: 'Paternity Leave', icon: 'Pa' },
    { value: 'study', label: 'Study Leave', icon: 'St' },
    { value: 'other', label: 'Other', icon: 'O' }
  ];
  statuses = ['pending', 'approved', 'rejected'];

  form: any = {
    applicantType: 'student',
    applicantId: '',
    leaveType: 'sick',
    startDate: '',
    endDate: '',
    reason: '',
  };

  // Process leave modal
  processForm = {
    status: 'approved' as 'approved' | 'rejected',
    comment: ''
  };
  processingLeave: LeaveApplication | null = null;

  // View leave modal
  viewingLeave: LeaveApplication | null = null;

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
    this.leaveService.getAll(
      this.filterType || undefined,
      this.filterStatus || undefined,
      this.filterDateFrom || undefined,
      this.filterDateTo || undefined
    ).subscribe({
      next: (data: any) => {
        this.leaves = data;
        this.calculateStats();
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Failed to load leave applications';
      },
    });
  }

  calculateStats() {
    this.stats = {
      total: this.leaves.length,
      pending: this.leaves.filter(l => l.status === 'pending').length,
      approved: this.leaves.filter(l => l.status === 'approved').length,
      rejected: this.leaves.filter(l => l.status === 'rejected').length,
    };
  }

  applyFilters() {
    let result = [...this.leaves];

    if (this.filterLeaveType) {
      result = result.filter(l => l.leaveType === this.filterLeaveType);
    }

    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      result = result.filter(l => {
        const applicant = this.getApplicantObject(l);
        const name = applicant ? `${applicant.firstName} ${applicant.lastName}`.toLowerCase() : '';
        return name.includes(query) || l.reason?.toLowerCase().includes(query);
      });
    }

    this.filteredLeaves = result;
  }

  clearFilters() {
    this.filterType = '';
    this.filterStatus = '';
    this.filterLeaveType = '';
    this.filterDateFrom = '';
    this.filterDateTo = '';
    this.searchQuery = '';
    this.loadLeaves();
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
      const today = new Date().toISOString().split('T')[0];
      this.form = {
        applicantType: 'student',
        applicantId: '',
        leaveType: 'sick',
        startDate: today,
        endDate: today,
        reason: ''
      };
      this.applicants = this.students;
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingId = null;
  }

  isFormValid(): boolean {
    return !!(
      this.form.applicantType &&
      this.form.applicantId &&
      this.form.leaveType &&
      this.form.startDate &&
      this.form.endDate &&
      this.form.reason?.trim()
    );
  }

  getDuration(): number {
    if (!this.form.startDate || !this.form.endDate) return 0;
    const start = new Date(this.form.startDate);
    const end = new Date(this.form.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  save() {
    if (!this.isFormValid()) {
      this.error = 'Please fill in all required fields';
      return;
    }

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
      error: (err: any) => {
        this.error = err.error?.message || 'Failed to save';
      },
    });
  }

  // View leave details
  viewLeave(leave: LeaveApplication) {
    this.viewingLeave = leave;
    this.showViewModal = true;
  }

  closeViewModal() {
    this.showViewModal = false;
    this.viewingLeave = null;
  }

  // Process leave (approve/reject)
  openProcessModal(leave: LeaveApplication, status: 'approved' | 'rejected') {
    this.processingLeave = leave;
    this.processForm = { status, comment: '' };
    this.showProcessModal = true;
  }

  closeProcessModal() {
    this.showProcessModal = false;
    this.processingLeave = null;
    this.processForm = { status: 'approved', comment: '' };
  }

  confirmProcess() {
    if (!this.processingLeave) return;

    this.leaveService.process(
      this.processingLeave._id,
      this.processForm.status,
      this.processForm.comment
    ).subscribe({
      next: () => {
        this.success = `Leave ${this.processForm.status}!`;
        this.closeProcessModal();
        this.loadLeaves();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Failed to process';
      },
    });
  }

  deleteLeave(id: string) {
    if (!confirm('Delete this leave application?')) return;
    this.leaveService.delete(id).subscribe({
      next: () => {
        this.success = 'Leave application deleted!';
        this.loadLeaves();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => {
        this.error = err.error?.message || 'Failed to delete';
      },
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending':
        return this.darkMode
          ? 'bg-yellow-900/50 text-yellow-300 border border-yellow-700'
          : 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return this.darkMode
          ? 'bg-green-900/50 text-green-300 border border-green-700'
          : 'bg-green-100 text-green-800';
      case 'rejected':
        return this.darkMode
          ? 'bg-red-900/50 text-red-300 border border-red-700'
          : 'bg-red-100 text-red-800';
      default:
        return this.darkMode
          ? 'bg-slate-700 text-slate-300'
          : 'bg-gray-100 text-gray-800';
    }
  }

  getLeaveTypeClass(type: string): string {
    const colors: Record<string, string> = {
      sick: this.darkMode ? 'bg-red-900/40 text-red-300' : 'bg-red-100 text-red-700',
      personal: this.darkMode ? 'bg-blue-900/40 text-blue-300' : 'bg-blue-100 text-blue-700',
      family: this.darkMode ? 'bg-purple-900/40 text-purple-300' : 'bg-purple-100 text-purple-700',
      maternity: this.darkMode ? 'bg-pink-900/40 text-pink-300' : 'bg-pink-100 text-pink-700',
      paternity: this.darkMode ? 'bg-indigo-900/40 text-indigo-300' : 'bg-indigo-100 text-indigo-700',
      study: this.darkMode ? 'bg-cyan-900/40 text-cyan-300' : 'bg-cyan-100 text-cyan-700',
      other: this.darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700',
    };
    return colors[type] || colors['other'];
  }

  getApplicantTypeClass(type: string): string {
    return type === 'student'
      ? this.darkMode ? 'bg-blue-900/40 text-blue-300' : 'bg-blue-100 text-blue-800'
      : this.darkMode ? 'bg-purple-900/40 text-purple-300' : 'bg-purple-100 text-purple-800';
  }

  getApplicantObject(leave: LeaveApplication): any {
    return leave.applicantType === 'student'
      ? this.students.find(s => s._id === leave.applicantId)
      : this.staff.find(s => s._id === leave.applicantId);
  }

  getApplicantName(leave: LeaveApplication): string {
    const applicant = this.getApplicantObject(leave);
    if (!applicant) return 'Unknown';
    return `${applicant.firstName} ${applicant.lastName}`;
  }

  getApplicantDetails(leave: LeaveApplication): string {
    const applicant = this.getApplicantObject(leave);
    if (!applicant) return '';
    if (leave.applicantType === 'student') {
      return applicant.admissionNumber || applicant.email || '';
    }
    return applicant.employeeNumber || applicant.email || '';
  }

  getLeaveDuration(leave: LeaveApplication): number {
    const start = new Date(leave.startDate);
    const end = new Date(leave.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  getLeaveTypeLabel(type: string): string {
    const found = this.leaveTypes.find(t => t.value === type);
    return found ? found.label : type;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}
