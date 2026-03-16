import { Component, OnInit } from '@angular/core';
import { Notification, NotificationService } from './notification.service';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './notifications.component.html',
})
export class NotificationsComponent implements OnInit {
  notifications: Notification[] = [];
  loading = true;

  constructor(private notificationService: NotificationService) {}

  ngOnInit() {
    this.notificationService.getAll().subscribe({
      next: n => { this.notifications = n; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  markAsRead(id: string) {
    this.notificationService.markAsRead(id).subscribe();
  }
}
