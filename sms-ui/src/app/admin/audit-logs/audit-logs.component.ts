import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuditLog, AuditLogQuery, AuditLogResponse, AuditLogService, AuditLogStats } from './audit-log.service';
import { ThemeService } from '../../shared/services/theme.service';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './audit-logs.component.html',
})
export class AuditLogsComponent implements OnInit {
  darkMode = false;
  loading = true;
  logs: AuditLog[] = [];
  stats: AuditLogStats | null = null;
  total = 0;
  page = 1;
  limit = 25;
  totalPages = 1;

  // Filters
  filterCategory = '';
  filterStatus = '';
  filterAction = '';
  searchText = '';
  startDate = '';
  endDate = '';

  // Retention
  showRetentionModal = false;
  retentionDays = 90;
  cleaningUp = false;
  cleanupResult: { deleted: number; cutoffDate: string } | null = null;

  // Detail modal
  selectedLog: AuditLog | null = null;

  categories = [
    'auth', 'students', 'staff', 'classes', 'subjects', 'attendance',
    'performance', 'grading', 'exams', 'timetable', 'payments',
    'fee-structures', 'approvals', 'discipline', 'leaves', 'events',
    'academic-years', 'settings', 'maintenance', 'backup', 'notifications',
    'users', 'organizations', 'branches', 'other',
  ];

  actions = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

  constructor(
    private auditLogService: AuditLogService,
    private themeService: ThemeService,
  ) {}

  ngOnInit() {
    this.themeService.darkMode$.subscribe((d) => (this.darkMode = d));
    this.loadStats();
    this.loadLogs();
  }

  loadLogs() {
    this.loading = true;
    const query: AuditLogQuery = {
      page: this.page,
      limit: this.limit,
    };
    if (this.filterCategory) query.category = this.filterCategory;
    if (this.filterStatus) query.status = this.filterStatus;
    if (this.filterAction) query.action = this.filterAction;
    if (this.searchText) query.search = this.searchText;
    if (this.startDate) query.startDate = this.startDate;
    if (this.endDate) query.endDate = this.endDate;

    this.auditLogService.getLogs(query).subscribe({
      next: (res: AuditLogResponse) => {
        this.logs = res.logs;
        this.total = res.total;
        this.page = res.page;
        this.totalPages = res.totalPages;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  loadStats() {
    this.auditLogService.getStats().subscribe({
      next: (s) => (this.stats = s),
      error: () => {},
    });
  }

  applyFilters() {
    this.page = 1;
    this.loadLogs();
  }

  clearFilters() {
    this.filterCategory = '';
    this.filterStatus = '';
    this.filterAction = '';
    this.searchText = '';
    this.startDate = '';
    this.endDate = '';
    this.page = 1;
    this.loadLogs();
  }

  goToPage(p: number) {
    if (p < 1 || p > this.totalPages) return;
    this.page = p;
    this.loadLogs();
  }

  openDetail(log: AuditLog) {
    this.selectedLog = log;
  }

  closeDetail() {
    this.selectedLog = null;
  }

  openRetention() {
    this.cleanupResult = null;
    this.showRetentionModal = true;
  }

  closeRetention() {
    this.showRetentionModal = false;
    this.cleanupResult = null;
  }

  runCleanup() {
    this.cleaningUp = true;
    this.auditLogService.cleanup(this.retentionDays).subscribe({
      next: (res) => {
        this.cleanupResult = res;
        this.cleaningUp = false;
        this.loadLogs();
        this.loadStats();
      },
      error: () => {
        this.cleaningUp = false;
      },
    });
  }

  getTimeAgo(date: string): string {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  }

  getStatusColor(status: string): string {
    if (status === 'success') {
      return this.darkMode ? 'text-emerald-400 bg-emerald-900/30' : 'text-emerald-700 bg-emerald-100';
    }
    return this.darkMode ? 'text-red-400 bg-red-900/30' : 'text-red-700 bg-red-100';
  }

  getActionColor(action: string): string {
    const map: Record<string, string> = {
      GET: this.darkMode ? 'text-blue-400 bg-blue-900/30' : 'text-blue-700 bg-blue-100',
      POST: this.darkMode ? 'text-green-400 bg-green-900/30' : 'text-green-700 bg-green-100',
      PUT: this.darkMode ? 'text-amber-400 bg-amber-900/30' : 'text-amber-700 bg-amber-100',
      PATCH: this.darkMode ? 'text-amber-400 bg-amber-900/30' : 'text-amber-700 bg-amber-100',
      DELETE: this.darkMode ? 'text-red-400 bg-red-900/30' : 'text-red-700 bg-red-100',
    };
    return map[action] || (this.darkMode ? 'text-slate-400 bg-slate-700' : 'text-gray-700 bg-gray-100');
  }

  getCategoryLabel(cat: string): string {
    return cat.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }

  getVisiblePages(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.page - 2);
    const end = Math.min(this.totalPages, this.page + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }
}
