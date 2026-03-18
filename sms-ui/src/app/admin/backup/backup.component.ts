import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BackupService } from './backup.service';
import { ThemeService } from '../../shared/services/theme.service';

export interface BackupRecord {
  id: string;
  filename: string;
  date: string;
  size: string;
  status: 'completed' | 'failed';
}

@Component({
  selector: 'app-backup',
  standalone: true,
  templateUrl: './backup.component.html',
  imports: [CommonModule],
})
export class BackupComponent implements OnInit {
  loading = false;
  darkMode = false;
  backupHistory: BackupRecord[] = [];
  successMessage = '';
  errorMessage = '';

  private storageKey = 'sms_backup_history';

  constructor(
    private backupService: BackupService,
    private themeService: ThemeService,
  ) {}

  ngOnInit() {
    this.themeService.darkMode$.subscribe(d => (this.darkMode = d));
    this.loadHistory();
  }

  download() {
    this.loading = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.backupService.downloadBackup().subscribe({
      next: blob => {
        const filename = `sms-backup-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);

        this.addToHistory({
          id: crypto.randomUUID(),
          filename,
          date: new Date().toISOString(),
          size: this.formatBytes(blob.size),
          status: 'completed',
        });

        this.successMessage = 'Backup downloaded successfully!';
        this.loading = false;
      },
      error: () => {
        this.addToHistory({
          id: crypto.randomUUID(),
          filename: `sms-backup-${new Date().toISOString().slice(0, 10)}.json`,
          date: new Date().toISOString(),
          size: '—',
          status: 'failed',
        });
        this.errorMessage = 'Failed to generate backup. Please try again.';
        this.loading = false;
      },
    });
  }

  deleteRecord(id: string) {
    this.backupHistory = this.backupHistory.filter(r => r.id !== id);
    this.saveHistory();
  }

  clearHistory() {
    this.backupHistory = [];
    this.saveHistory();
  }

  private addToHistory(record: BackupRecord) {
    this.backupHistory.unshift(record);
    if (this.backupHistory.length > 50) {
      this.backupHistory = this.backupHistory.slice(0, 50);
    }
    this.saveHistory();
  }

  private loadHistory() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        this.backupHistory = JSON.parse(data);
      }
    } catch {
      this.backupHistory = [];
    }
  }

  private saveHistory() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.backupHistory));
  }

  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  formatDate(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
