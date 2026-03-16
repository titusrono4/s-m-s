
import { Component, OnInit } from '@angular/core';
import { MaintenanceService, MaintenanceStatus } from './maintenance.service';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-maintenance',
  templateUrl: './maintenance.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
})
export class MaintenanceComponent implements OnInit {
  status: MaintenanceStatus | null = null;
  loading = true;
  customMessage = '';

  constructor(private maintenanceService: MaintenanceService) {}

  ngOnInit() {
    this.maintenanceService.getStatus().subscribe({
      next: s => { this.status = s; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  enable() {
    this.maintenanceService.enable(this.customMessage).subscribe(s => this.status = s);
  }

  disable() {
    this.maintenanceService.disable().subscribe(s => this.status = s);
  }
}
