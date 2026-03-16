import { Component, OnInit } from '@angular/core';
import { AuditLog, AuditLogService } from './audit-log.service';
import { CommonModule, DatePipe, JsonPipe } from '@angular/common';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, DatePipe, JsonPipe],
  templateUrl: './audit-logs.component.html',
})
export class AuditLogsComponent implements OnInit {
  logs: AuditLog[] = [];
  loading = true;

  constructor(private auditLogService: AuditLogService) {}

  ngOnInit() {
    this.auditLogService.getLogs().subscribe({
      next: logs => { this.logs = logs; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }
}
