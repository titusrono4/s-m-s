import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionService, PERMISSION_GROUPS, PermissionGroup, SchoolPermission } from '../../shared/services/permission.service';

interface ModulePermissions {
  name: string;
  icon: string;
  view?: SchoolPermission;
  create?: SchoolPermission;
  edit?: SchoolPermission;
  delete?: SchoolPermission;
  approve?: SchoolPermission;
  other?: { key: SchoolPermission; label: string }[];
}

@Component({
  selector: 'app-permissions-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (isOpen) {
      <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div class="w-full max-w-5xl rounded-xl shadow-xl flex flex-col max-h-[90vh]"
          [class]="darkMode ? 'bg-slate-800' : 'bg-white'">
          <!-- Header -->
          <div class="flex items-center justify-between p-4 border-b shrink-0"
            [class]="darkMode ? 'border-slate-700' : 'border-gray-200'">
            <div>
              <h2 class="text-lg font-semibold" [class]="darkMode ? 'text-white' : 'text-gray-900'">
                Manage Permissions
              </h2>
              <p class="text-sm mt-0.5" [class]="darkMode ? 'text-slate-400' : 'text-gray-500'">
                {{ userName }} ({{ userRole }})
              </p>
            </div>
            <button (click)="close()" class="p-1.5 rounded-lg transition-colors"
              [class]="darkMode ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-gray-100 text-gray-500'">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <!-- Quick actions bar -->
          <div class="flex items-center justify-between gap-3 px-4 py-3 border-b shrink-0"
            [class]="darkMode ? 'border-slate-700 bg-slate-800/50' : 'border-gray-200 bg-gray-50'">
            <div class="flex items-center gap-2">
              <input [(ngModel)]="searchTerm" (ngModelChange)="filterModules()" placeholder="Search modules..."
                class="px-3 py-1.5 rounded-lg border text-sm w-64"
                [class]="darkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-white border-gray-300 placeholder-gray-400'" />
            </div>
            <div class="flex items-center gap-2">
              <button (click)="selectAll()" class="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors">
                Select All
              </button>
              <button (click)="deselectAll()" class="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors"
                [class]="darkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'">
                Clear All
              </button>
            </div>
          </div>

          @if (loading) {
            <div class="flex justify-center py-12">
              <div class="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          }

          @if (error) {
            <div class="mx-4 mt-3 p-3 rounded-lg bg-red-100 text-red-800 text-sm">{{ error }}</div>
          }

          <!-- Permissions Table -->
          <div class="flex-1 overflow-auto">
            <table class="w-full">
              <thead class="sticky top-0 z-10" [class]="darkMode ? 'bg-slate-700' : 'bg-gray-100'">
                <tr>
                  <th class="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                    [class]="darkMode ? 'text-slate-300' : 'text-gray-600'">Module</th>
                  <th class="text-center px-3 py-3 text-xs font-semibold uppercase tracking-wider w-20"
                    [class]="darkMode ? 'text-slate-300' : 'text-gray-600'">View</th>
                  <th class="text-center px-3 py-3 text-xs font-semibold uppercase tracking-wider w-20"
                    [class]="darkMode ? 'text-slate-300' : 'text-gray-600'">Create</th>
                  <th class="text-center px-3 py-3 text-xs font-semibold uppercase tracking-wider w-20"
                    [class]="darkMode ? 'text-slate-300' : 'text-gray-600'">Edit</th>
                  <th class="text-center px-3 py-3 text-xs font-semibold uppercase tracking-wider w-20"
                    [class]="darkMode ? 'text-slate-300' : 'text-gray-600'">Delete</th>
                  <th class="text-center px-3 py-3 text-xs font-semibold uppercase tracking-wider w-20"
                    [class]="darkMode ? 'text-slate-300' : 'text-gray-600'">Approve</th>
                  <th class="text-center px-3 py-3 text-xs font-semibold uppercase tracking-wider w-20"
                    [class]="darkMode ? 'text-slate-300' : 'text-gray-600'">Other</th>
                  <th class="text-center px-3 py-3 text-xs font-semibold uppercase tracking-wider w-24"
                    [class]="darkMode ? 'text-slate-300' : 'text-gray-600'">Mark All</th>
                </tr>
              </thead>
              <tbody>
                @for (module of filteredModules; track module.name; let i = $index) {
                  <tr class="border-t transition-colors"
                    [class]="darkMode
                      ? 'border-slate-700 hover:bg-slate-700/50' + (i % 2 === 0 ? ' bg-slate-800' : ' bg-slate-800/50')
                      : 'border-gray-100 hover:bg-gray-50' + (i % 2 === 0 ? ' bg-white' : ' bg-gray-50/50')">
                    <!-- Module Name -->
                    <td class="px-4 py-3">
                      <div class="flex items-center gap-2">
                        <span class="text-base">{{ module.icon }}</span>
                        <span class="text-sm font-medium" [class]="darkMode ? 'text-white' : 'text-gray-900'">
                          {{ module.name }}
                        </span>
                      </div>
                    </td>

                    <!-- View -->
                    <td class="text-center px-3 py-3">
                      @if (module.view) {
                        <label class="inline-flex items-center justify-center cursor-pointer">
                          <input type="checkbox" [checked]="selectedPermissions.has(module.view)"
                            (change)="togglePermission(module.view)"
                            class="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" />
                        </label>
                      } @else {
                        <span class="text-gray-300">-</span>
                      }
                    </td>

                    <!-- Create -->
                    <td class="text-center px-3 py-3">
                      @if (module.create) {
                        <label class="inline-flex items-center justify-center cursor-pointer">
                          <input type="checkbox" [checked]="selectedPermissions.has(module.create)"
                            (change)="togglePermission(module.create)"
                            class="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer" />
                        </label>
                      } @else {
                        <span class="text-gray-300">-</span>
                      }
                    </td>

                    <!-- Edit -->
                    <td class="text-center px-3 py-3">
                      @if (module.edit) {
                        <label class="inline-flex items-center justify-center cursor-pointer">
                          <input type="checkbox" [checked]="selectedPermissions.has(module.edit)"
                            (change)="togglePermission(module.edit)"
                            class="w-4 h-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500 cursor-pointer" />
                        </label>
                      } @else {
                        <span class="text-gray-300">-</span>
                      }
                    </td>

                    <!-- Delete -->
                    <td class="text-center px-3 py-3">
                      @if (module.delete) {
                        <label class="inline-flex items-center justify-center cursor-pointer">
                          <input type="checkbox" [checked]="selectedPermissions.has(module.delete)"
                            (change)="togglePermission(module.delete)"
                            class="w-4 h-4 rounded border-gray-300 text-red-600 focus:ring-red-500 cursor-pointer" />
                        </label>
                      } @else {
                        <span class="text-gray-300">-</span>
                      }
                    </td>

                    <!-- Approve -->
                    <td class="text-center px-3 py-3">
                      @if (module.approve) {
                        <label class="inline-flex items-center justify-center cursor-pointer">
                          <input type="checkbox" [checked]="selectedPermissions.has(module.approve)"
                            (change)="togglePermission(module.approve)"
                            class="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer" />
                        </label>
                      } @else {
                        <span class="text-gray-300">-</span>
                      }
                    </td>

                    <!-- Other permissions -->
                    <td class="text-center px-3 py-3">
                      @if (module.other && module.other.length > 0) {
                        <div class="relative group">
                          <button class="px-2 py-1 text-xs rounded-lg transition-colors"
                            [class]="getOtherSelectedCount(module) > 0
                              ? 'bg-blue-100 text-blue-700'
                              : (darkMode ? 'bg-slate-600 text-slate-300' : 'bg-gray-200 text-gray-600')">
                            {{ getOtherSelectedCount(module) }}/{{ module.other.length }}
                          </button>
                          <!-- Tooltip/Dropdown on hover -->
                          <div class="absolute right-0 top-full mt-1 w-48 rounded-lg shadow-lg border z-20 hidden group-hover:block"
                            [class]="darkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-200'">
                            <div class="p-2 space-y-1">
                              @for (perm of module.other; track perm.key) {
                                <label class="flex items-center gap-2 py-1 px-2 rounded cursor-pointer text-xs"
                                  [class]="darkMode ? 'hover:bg-slate-600 text-slate-300' : 'hover:bg-gray-100 text-gray-700'">
                                  <input type="checkbox" [checked]="selectedPermissions.has(perm.key)"
                                    (change)="togglePermission(perm.key)"
                                    class="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                  <span>{{ perm.label }}</span>
                                </label>
                              }
                            </div>
                          </div>
                        </div>
                      } @else {
                        <span class="text-gray-300">-</span>
                      }
                    </td>

                    <!-- Mark All -->
                    <td class="text-center px-3 py-3">
                      <label class="inline-flex items-center justify-center cursor-pointer">
                        <input type="checkbox" [checked]="isModuleAllSelected(module)"
                          [indeterminate]="isModulePartiallySelected(module)"
                          (change)="toggleModuleAll(module)"
                          class="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" />
                      </label>
                    </td>
                  </tr>
                }
              </tbody>
            </table>

            @if (filteredModules.length === 0 && !loading) {
              <div class="py-12 text-center" [class]="darkMode ? 'text-slate-400' : 'text-gray-500'">
                No modules found matching "{{ searchTerm }}"
              </div>
            }
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-between p-4 border-t shrink-0"
            [class]="darkMode ? 'border-slate-700 bg-slate-800/50' : 'border-gray-200 bg-gray-50'">
            <div class="flex items-center gap-4">
              <span class="text-sm font-medium" [class]="darkMode ? 'text-white' : 'text-gray-900'">
                {{ selectedPermissions.size }} permissions selected
              </span>
              <div class="flex items-center gap-3 text-xs" [class]="darkMode ? 'text-slate-400' : 'text-gray-500'">
                <span class="flex items-center gap-1">
                  <span class="w-3 h-3 rounded bg-blue-500"></span> View
                </span>
                <span class="flex items-center gap-1">
                  <span class="w-3 h-3 rounded bg-green-500"></span> Create
                </span>
                <span class="flex items-center gap-1">
                  <span class="w-3 h-3 rounded bg-yellow-500"></span> Edit
                </span>
                <span class="flex items-center gap-1">
                  <span class="w-3 h-3 rounded bg-red-500"></span> Delete
                </span>
                <span class="flex items-center gap-1">
                  <span class="w-3 h-3 rounded bg-purple-500"></span> Approve
                </span>
              </div>
            </div>
            <div class="flex gap-3">
              <button (click)="close()" class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                [class]="darkMode ? 'text-slate-300 hover:bg-slate-700' : 'text-gray-600 hover:bg-gray-100'">
                Cancel
              </button>
              <button (click)="save()" [disabled]="saving"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium disabled:opacity-50 transition-colors">
                {{ saving ? 'Saving...' : 'Save Permissions' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class PermissionsModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() userId = '';
  @Input() userName = '';
  @Input() userRole = '';
  @Input() darkMode = false;
  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  modules: ModulePermissions[] = [];
  filteredModules: ModulePermissions[] = [];
  selectedPermissions = new Set<string>();
  searchTerm = '';
  loading = false;
  saving = false;
  error = '';

  // Security: Hide Organizations and Branches permission groups from the modal
  private hiddenGroups = ['Organizations', 'Branches'];

  constructor(private permissionService: PermissionService) {
    this.initModules();
  }

  private initModules() {
    // Map PERMISSION_GROUPS to table-friendly structure
    this.modules = PERMISSION_GROUPS
      .filter(g => !this.hiddenGroups.includes(g.name))
      .map(group => this.mapGroupToModule(group));
    this.filteredModules = this.modules;
  }

  private mapGroupToModule(group: PermissionGroup): ModulePermissions {
    const module: ModulePermissions = {
      name: group.name,
      icon: group.icon,
      other: [],
    };

    group.permissions.forEach(perm => {
      const keyUpper = perm.key.toUpperCase();

      if (keyUpper.startsWith('VIEW_') || keyUpper === 'VIEW_DASHBOARD') {
        module.view = perm.key;
      } else if (keyUpper.startsWith('CREATE_') || keyUpper === 'TAKE_ATTENDANCE') {
        module.create = perm.key;
      } else if (keyUpper.startsWith('EDIT_')) {
        module.edit = perm.key;
      } else if (keyUpper.startsWith('DELETE_')) {
        module.delete = perm.key;
      } else if (keyUpper.startsWith('APPROVE_')) {
        module.approve = perm.key;
      } else {
        // Other permissions (Manage, Export, System Settings, etc.)
        module.other!.push({ key: perm.key, label: perm.label });
      }
    });

    return module;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen && this.userId) {
      this.loadPermissions();
    }
    if (changes['isOpen'] && !this.isOpen) {
      this.searchTerm = '';
      this.filteredModules = this.modules;
    }
  }

  loadPermissions() {
    this.loading = true;
    this.error = '';
    this.permissionService.getUserPermissions(this.userId).subscribe({
      next: (perms: string[]) => {
        this.selectedPermissions = new Set(perms);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.selectedPermissions = new Set();
      },
    });
  }

  filterModules() {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredModules = this.modules;
    } else {
      this.filteredModules = this.modules.filter(m =>
        m.name.toLowerCase().includes(term)
      );
    }
  }

  togglePermission(key: SchoolPermission) {
    if (this.selectedPermissions.has(key)) {
      this.selectedPermissions.delete(key);
    } else {
      this.selectedPermissions.add(key);
    }
  }

  getModulePermissions(module: ModulePermissions): SchoolPermission[] {
    const perms: SchoolPermission[] = [];
    if (module.view) perms.push(module.view);
    if (module.create) perms.push(module.create);
    if (module.edit) perms.push(module.edit);
    if (module.delete) perms.push(module.delete);
    if (module.approve) perms.push(module.approve);
    if (module.other) perms.push(...module.other.map(p => p.key));
    return perms;
  }

  isModuleAllSelected(module: ModulePermissions): boolean {
    const perms = this.getModulePermissions(module);
    return perms.length > 0 && perms.every(p => this.selectedPermissions.has(p));
  }

  isModulePartiallySelected(module: ModulePermissions): boolean {
    const perms = this.getModulePermissions(module);
    const selectedCount = perms.filter(p => this.selectedPermissions.has(p)).length;
    return selectedCount > 0 && selectedCount < perms.length;
  }

  toggleModuleAll(module: ModulePermissions) {
    const perms = this.getModulePermissions(module);
    if (this.isModuleAllSelected(module)) {
      perms.forEach(p => this.selectedPermissions.delete(p));
    } else {
      perms.forEach(p => this.selectedPermissions.add(p));
    }
  }

  getOtherSelectedCount(module: ModulePermissions): number {
    if (!module.other) return 0;
    return module.other.filter(p => this.selectedPermissions.has(p.key)).length;
  }

  selectAll() {
    this.modules.forEach(module => {
      this.getModulePermissions(module).forEach(p => this.selectedPermissions.add(p));
    });
  }

  deselectAll() {
    this.selectedPermissions.clear();
  }

  save() {
    this.saving = true;
    this.error = '';
    this.permissionService.updateUserPermissions(this.userId, Array.from(this.selectedPermissions)).subscribe({
      next: () => {
        this.saving = false;
        this.saved.emit();
        this.close();
      },
      error: (err: any) => {
        this.saving = false;
        this.error = err.error?.message || 'Failed to save permissions';
      },
    });
  }

  close() {
    this.closed.emit();
  }
}
