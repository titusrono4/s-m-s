import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Notification, NotificationService } from './notification.service';
import { ThemeService } from '../../shared/services/theme.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notifications.component.html',
})
export class NotificationsComponent implements OnInit {
  notifications: Notification[] = [];
  loading = true;
  darkMode = false;
  total = 0;
  unreadCount = 0;
  page = 1;
  limit = 20;

  activeFilter: 'all' | 'unread' | 'read' = 'all';
  activeCategory = '';

  categories = [
    { value: '', label: 'All Categories' },
    { value: 'system', label: 'System' },
    { value: 'academic', label: 'Academic' },
    { value: 'attendance', label: 'Attendance' },
    { value: 'payment', label: 'Payment' },
    { value: 'discipline', label: 'Discipline' },
    { value: 'leave', label: 'Leave' },
    { value: 'exam', label: 'Exam' },
    { value: 'staff', label: 'Staff' },
    { value: 'event', label: 'Event' },
    { value: 'approval', label: 'Approval' },
  ];

  constructor(
    private notificationService: NotificationService,
    private themeService: ThemeService,
  ) {}

  ngOnInit() {
    this.themeService.darkMode$.subscribe(d => (this.darkMode = d));
    this.loadNotifications();
  }

  loadNotifications() {
    this.loading = true;
    const params: any = { page: this.page, limit: this.limit };
    if (this.activeCategory) params.category = this.activeCategory;
    if (this.activeFilter === 'unread') params.read = 'false';
    if (this.activeFilter === 'read') params.read = 'true';

    this.notificationService.getAll(params).subscribe({
      next: res => {
        this.notifications = res.notifications;
        this.total = res.total;
        this.unreadCount = res.unreadCount;
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  setFilter(filter: 'all' | 'unread' | 'read') {
    this.activeFilter = filter;
    this.page = 1;
    this.loadNotifications();
  }

  setCategory(cat: string) {
    this.activeCategory = cat;
    this.page = 1;
    this.loadNotifications();
  }

  markAsRead(n: Notification) {
    if (n.read) return;
    this.notificationService.markAsRead(n._id).subscribe(() => {
      n.read = true;
      this.unreadCount = Math.max(0, this.unreadCount - 1);
    });
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.notifications.forEach(n => (n.read = true));
      this.unreadCount = 0;
    });
  }

  deleteNotification(id: string) {
    this.notificationService.delete(id).subscribe(() => {
      const n = this.notifications.find(x => x._id === id);
      if (n && !n.read) this.unreadCount = Math.max(0, this.unreadCount - 1);
      this.notifications = this.notifications.filter(x => x._id !== id);
      this.total--;
    });
  }

  deleteAllRead() {
    this.notificationService.deleteAllRead().subscribe(() => {
      this.notifications = this.notifications.filter(n => !n.read);
      this.loadNotifications();
    });
  }

  nextPage() {
    if (this.page * this.limit < this.total) {
      this.page++;
      this.loadNotifications();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.loadNotifications();
    }
  }

  getTimeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  getCategoryIcon(cat: string): string {
    const map: Record<string, string> = {
      system: 'settings', academic: 'school', attendance: 'fact_check',
      payment: 'payments', discipline: 'gavel', leave: 'event_busy',
      exam: 'quiz', staff: 'badge', event: 'event', approval: 'approval',
    };
    return map[cat] || 'notifications';
  }

  getTypeColor(type: string): string {
    const map: Record<string, string> = {
      info: 'blue', success: 'green', warning: 'amber', error: 'red',
    };
    return map[type] || 'blue';
  }
}
