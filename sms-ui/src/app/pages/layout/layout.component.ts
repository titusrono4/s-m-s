import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../authentication/core/auth/auth.service';
import { ThemeService } from '../../shared/services/theme.service';
import { MaintenanceService, MaintenanceStatus } from '../../admin/maintenance/maintenance.service';
import { NotificationService, Notification } from '../../admin/notifications/notification.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css'],
})
export class LayoutComponent implements OnInit {
  user: any;
  sidebarOpen = true;
  darkMode = false;

  maintenanceStatus: MaintenanceStatus | null = null;
  showMaintenanceModal = false;
  isSuperAdmin = false;

  // Notifications
  unreadCount = 0;
  recentNotifications: Notification[] = [];
  showNotificationDropdown = false;

  navItems = [
    { path: '/app/dashboard', label: 'Dashboard', icon: 'home' },
    { path: '/app/organizations', label: 'Organizations', icon: 'business' },
    { path: '/app/branches', label: 'Branches', icon: 'storefront' },
    { path: '/app/users', label: 'Users', icon: 'person' },
    { path: '/app/staff', label: 'Staff', icon: 'badge' },
    { path: '/app/classes', label: 'Classes', icon: 'school' },
    { path: '/app/subjects', label: 'Subjects', icon: 'book' },
    { path: '/app/students', label: 'Students', icon: 'people' },
    { path: '/app/attendance', label: 'Attendance', icon: 'fact_check' },
    { path: '/app/timetable', label: 'Timetable', icon: 'schedule' },
    { path: '/app/exams', label: 'Exams', icon: 'quiz' },
    { path: '/app/grading', label: 'Grading', icon: 'grade' },
    { path: '/app/performance', label: 'Performance', icon: 'bar_chart' },
    { path: '/app/payments', label: 'Payments', icon: 'payments' },
    { path: '/app/discipline', label: 'Discipline', icon: 'gavel' },
    { path: '/app/leave', label: 'Leave', icon: 'event_busy' },
    { path: '/app/events', label: 'Calendar', icon: 'event' },
    { path: '/app/approvals', label: 'Approvals', icon: 'approval' },
    { path: '/app/reports', label: 'Reports', icon: 'assessment' },
    { path: '/app/notifications', label: 'Notifications', icon: 'notifications' },
    { path: '/app/audit-logs', label: 'Audit Logs', icon: 'history' },
    { path: '/app/system-settings', label: 'Settings', icon: 'settings' },
    { path: '/app/maintenance', label: 'Maintenance', icon: 'build' },
    { path: '/app/backup', label: 'Backup', icon: 'cloud_upload' },
  ];

  constructor(
    private authService: AuthService,
    private themeService: ThemeService,
    private maintenanceService: MaintenanceService,
    private notificationService: NotificationService,
  ) {}

  ngOnInit() {
    this.user = this.authService.getUser();
    this.isSuperAdmin = this.user?.role === 'super_admin';
    this.themeService.darkMode$.subscribe((isDark: boolean) => (this.darkMode = isDark));
    this.checkMaintenance();
    this.loadNotifications();

    // Subscribe to unread count changes
    this.notificationService.unreadCount$.subscribe(count => (this.unreadCount = count));
  }

  private loadNotifications() {
    this.notificationService.refreshUnreadCount();
    this.notificationService.getRecent(5).subscribe({
      next: notifications => (this.recentNotifications = notifications),
      error: () => {},
    });
  }

  toggleNotificationDropdown() {
    this.showNotificationDropdown = !this.showNotificationDropdown;
    if (this.showNotificationDropdown) {
      this.notificationService.getRecent(5).subscribe({
        next: notifications => (this.recentNotifications = notifications),
        error: () => {},
      });
    }
  }

  markNotificationRead(n: Notification) {
    if (n.read) return;
    this.notificationService.markAsRead(n._id).subscribe(() => {
      n.read = true;
    });
  }

  markAllNotificationsRead() {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.recentNotifications.forEach(n => (n.read = true));
    });
  }

  getTimeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.notification-dropdown-container')) {
      this.showNotificationDropdown = false;
    }
  }

  private checkMaintenance() {
    this.maintenanceService.getStatus().subscribe({
      next: status => {
        if (status?.enabled) {
          this.maintenanceStatus = status;
          this.showMaintenanceModal = true;
        }
      },
      error: () => {},
    });
  }

  dismissMaintenanceModal() {
    if (this.isSuperAdmin) {
      this.showMaintenanceModal = false;
    }
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  logout() {
    this.authService.logout();
  }
}
