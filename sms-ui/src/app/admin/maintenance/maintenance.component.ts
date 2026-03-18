import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaintenanceService, MaintenanceStatus } from './maintenance.service';
import { ThemeService } from '../../shared/services/theme.service';

@Component({
  selector: 'app-maintenance',
  templateUrl: './maintenance.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
})
export class MaintenanceComponent implements OnInit {
  status: MaintenanceStatus = { enabled: false, message: '' };
  loading = true;
  toggling = false;
  darkMode = false;
  customMessage = '';
  successMessage = '';
  errorMessage = '';
  showConfirmDisable = false;

  constructor(
    private maintenanceService: MaintenanceService,
    private themeService: ThemeService,
  ) {}

  ngOnInit() {
    this.themeService.darkMode$.subscribe(d => (this.darkMode = d));
    this.loadStatus();
  }

  private loadStatus() {
    this.loading = true;
    this.maintenanceService.getStatus().subscribe({
      next: s => {
        if (s) {
          this.status = s;
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  private defaultMessage = 'The system is currently undergoing scheduled maintenance. Please check back shortly.';

  enable() {
    this.toggling = true;
    this.clearMessages();
    const message = this.customMessage.trim() || this.defaultMessage;
    this.maintenanceService.enable(message).subscribe({
      next: s => {
        this.status = s;
        this.toggling = false;
        this.customMessage = '';
        this.successMessage = 'Maintenance mode enabled. Users will see the maintenance notice.';
      },
      error: () => {
        this.toggling = false;
        this.errorMessage = 'Failed to enable maintenance mode.';
      },
    });
  }

  disable() {
    this.toggling = true;
    this.clearMessages();
    this.showConfirmDisable = false;
    this.maintenanceService.disable().subscribe({
      next: s => {
        this.status = s;
        this.toggling = false;
        this.successMessage = 'Maintenance mode disabled. System is back online.';
      },
      error: () => {
        this.toggling = false;
        this.errorMessage = 'Failed to disable maintenance mode.';
      },
    });
  }

  private clearMessages() {
    this.successMessage = '';
    this.errorMessage = '';
  }

  getUptime(): string {
    if (!this.status?.enabledAt) return '';
    const diff = Date.now() - new Date(this.status.enabledAt).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    const remainMins = mins % 60;
    if (hrs < 24) return `${hrs}h ${remainMins}m`;
    const days = Math.floor(hrs / 24);
    const remainHrs = hrs % 24;
    return `${days}d ${remainHrs}h`;
  }
}
