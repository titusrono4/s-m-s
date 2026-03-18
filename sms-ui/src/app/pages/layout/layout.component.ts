import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../authentication/core/auth/auth.service';
import { ThemeService } from '../../shared/services/theme.service';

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
  ) {}

  ngOnInit() {
    this.user = this.authService.getUser();
    this.themeService.darkMode$.subscribe((isDark: boolean) => (this.darkMode = isDark));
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
