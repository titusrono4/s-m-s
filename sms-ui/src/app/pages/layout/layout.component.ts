import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../authentication/core/auth/auth.service';
import { ThemeService } from '../../shared/services/theme.service';
import { MaintenanceService, MaintenanceStatus } from '../../admin/maintenance/maintenance.service';
import { NotificationService, Notification } from '../../admin/notifications/notification.service';
import { BranchSwitcherComponent } from '../../shared/components/branch-switcher/branch-switcher.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, BranchSwitcherComponent],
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

  allNavItems = [
    { path: '/app/dashboard', label: 'Dashboard', icon: 'home', superAdminOnly: false },
    { path: '/app/organizations', label: 'Organizations', icon: 'business', superAdminOnly: true },
    { path: '/app/branches', label: 'Branches', icon: 'storefront', superAdminOnly: true },
    { path: '/app/users', label: 'Users', icon: 'person', superAdminOnly: false },
    { path: '/app/staff', label: 'Staff', icon: 'badge', superAdminOnly: false },
    { path: '/app/classes', label: 'Classes', icon: 'school', superAdminOnly: false },
    { path: '/app/subjects', label: 'Subjects', icon: 'book', superAdminOnly: false },
    { path: '/app/students', label: 'Students', icon: 'people', superAdminOnly: false },
    { path: '/app/attendance', label: 'Attendance', icon: 'fact_check', superAdminOnly: false },
    { path: '/app/timetable', label: 'Timetable', icon: 'schedule', superAdminOnly: false },
    { path: '/app/exams', label: 'Exams', icon: 'quiz', superAdminOnly: false },
    { path: '/app/grading', label: 'Grading', icon: 'grade', superAdminOnly: false },
    { path: '/app/performance', label: 'Performance', icon: 'bar_chart', superAdminOnly: false },
    { path: '/app/payments', label: 'Payments', icon: 'payments', superAdminOnly: false },
    { path: '/app/discipline', label: 'Discipline', icon: 'gavel', superAdminOnly: false },
    { path: '/app/leave', label: 'Leave', icon: 'event_busy', superAdminOnly: false },
    { path: '/app/events', label: 'Calendar', icon: 'event', superAdminOnly: false },
    { path: '/app/approvals', label: 'Approvals', icon: 'approval', superAdminOnly: false },
    { path: '/app/reports', label: 'Reports', icon: 'assessment', superAdminOnly: false },
    { path: '/app/notifications', label: 'Notifications', icon: 'notifications', superAdminOnly: false },
    { path: '/app/audit-logs', label: 'Audit Logs', icon: 'history', superAdminOnly: false },
    { path: '/app/system-settings', label: 'Settings', icon: 'settings', superAdminOnly: false },
    { path: '/app/maintenance', label: 'Maintenance', icon: 'build', superAdminOnly: false },
    { path: '/app/backup', label: 'Backup', icon: 'cloud_upload', superAdminOnly: false },
  ];

  get navItems() {
    return this.allNavItems.filter(item => !item.superAdminOnly || this.isSuperAdmin);
  }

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
