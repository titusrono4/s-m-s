import { Component, OnInit } from '@angular/core';
import { SystemSettings, SystemSettingsService } from './system-settings.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-system-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './system-settings.component.html',
})
export class SystemSettingsComponent implements OnInit {
  settings: SystemSettings | null = null;
  loading = true;

  constructor(private settingsService: SystemSettingsService) {}

  ngOnInit() {
    // Replace 'orgId' with actual organization id from auth/user context
    const orgId = 'orgId';
    this.settingsService.getSettings(orgId).subscribe({
      next: s => { this.settings = s; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  save() {
    if (!this.settings) return;
    this.settingsService.updateSettings(this.settings.organizationId, this.settings).subscribe();
  }
}
