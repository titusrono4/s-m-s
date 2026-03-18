import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SubjectService } from '../../shared/services/subject.service';
import { ClassService } from '../../shared/services/class.service';
import { StaffService } from '../../shared/services/staff.service';
import { ThemeService } from '../../shared/services/theme.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { ActionButtonsComponent, ActionButton, ActionType } from '../../shared/components/action-buttons/action-buttons.component';

@Component({
  selector: 'app-subjects',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent, ActionButtonsComponent],
  templateUrl: './subjects.component.html',
  styleUrls: ['./subjects.component.css'],
})
export class SubjectsComponent implements OnInit {
  darkMode = false;
  subjects: any[] = [];
  classes: any[] = [];
  teachers: any[] = [];
  loading = false;
  showModal = false;
  editingId: string | null = null;
  error = '';
  success = '';
  filterClassId = '';

  // Confirm dialog
  showConfirm = false;
  confirmTitle = '';
  confirmMessage = '';
  confirmType: 'danger' | 'warning' | 'info' | 'success' = 'danger';
  confirmAction: (() => void) | null = null;

  form = { name: '', code: '', classId: '', teacher: '' };

  constructor(
    private subjectService: SubjectService,
    private classService: ClassService,
    private staffService: StaffService,
    private themeService: ThemeService,
  ) {}

  ngOnInit() {
    this.themeService.darkMode$.subscribe((d: boolean) => (this.darkMode = d));
    this.classService.getAll().subscribe({ next: (c: any) => (this.classes = c) });
    this.staffService.getTeachers().subscribe({ next: (t: any) => (this.teachers = t) });
    this.loadSubjects();
  }

  loadSubjects() {
    this.loading = true;
    this.subjectService.getAll(this.filterClassId || undefined).subscribe({
      next: (data: any) => { this.subjects = data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  openModal(item?: any) {
    this.error = '';
    if (item) {
      this.editingId = item._id;
      this.form = { name: item.name, code: item.code, classId: item.classId?._id || '', teacher: item.teacher?._id || '' };
    } else {
      this.editingId = null;
      this.form = { name: '', code: '', classId: '', teacher: '' };
    }
    this.showModal = true;
  }

  closeModal() { this.showModal = false; this.editingId = null; }

  save() {
    const data: any = { ...this.form };
    if (!data.classId) delete data.classId;
    if (!data.teacher) delete data.teacher;

    const obs = this.editingId
      ? this.subjectService.update(this.editingId, data)
      : this.subjectService.create(data);

    obs.subscribe({
      next: () => {
        this.success = this.editingId ? 'Subject updated!' : 'Subject created!';
        this.closeModal();
        this.loadSubjects();
        setTimeout(() => (this.success = ''), 3000);
      },
      error: (err: any) => { this.error = err.error?.message || 'Failed to save'; },
    });
  }

  deleteSubject(id: string) {
    this.subjectService.delete(id).subscribe({
      next: () => { this.success = 'Subject deleted!'; this.loadSubjects(); this.showConfirm = false; setTimeout(() => (this.success = ''), 3000); },
      error: (err: any) => { this.error = err.error?.message || 'Failed to delete'; this.showConfirm = false; },
    });
  }

  confirmDelete(subj: any) {
    this.confirmTitle = 'Delete Subject';
    this.confirmMessage = `Delete "${subj.name}"? This cannot be undone.`;
    this.confirmType = 'danger';
    this.confirmAction = () => this.deleteSubject(subj._id);
    this.showConfirm = true;
  }

  getSubjectActions(): ActionButton[] {
    return [
      { type: 'edit', tooltip: 'Edit Subject' },
      { type: 'delete', tooltip: 'Delete Subject' },
    ];
  }

  onSubjectAction(action: ActionType, subj: any) {
    switch (action) {
      case 'edit': this.openModal(subj); break;
      case 'delete': this.confirmDelete(subj); break;
    }
  }
}
