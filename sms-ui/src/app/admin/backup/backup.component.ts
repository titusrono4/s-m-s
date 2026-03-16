import { Component } from '@angular/core';
import { BackupService } from './backup.service';

@Component({
  selector: 'app-backup',
  templateUrl: './backup.component.html',
})
export class BackupComponent {
  loading = false;

  constructor(private backupService: BackupService) {}

  download() {
    this.loading = true;
    this.backupService.downloadBackup().subscribe({
      next: blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sms-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }
}
