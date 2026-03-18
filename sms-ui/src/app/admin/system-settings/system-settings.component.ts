import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SystemSettings, PaymentMethod, SystemSettingsService } from './system-settings.service';
import { ThemeService } from '../../shared/services/theme.service';

@Component({
  selector: 'app-system-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './system-settings.component.html',
})
export class SystemSettingsComponent implements OnInit {
  activeTab: 'school' | 'general' | 'payments' = 'school';
  loading = true;
  saving = false;
  darkMode = false;
  successMessage = '';
  errorMessage = '';

  settings: SystemSettings = this.getDefaults();

  languages = [
    { value: 'en', label: 'English' },
    { value: 'sw', label: 'Swahili' },
    { value: 'fr', label: 'French' },
  ];

  timezones = [
    { value: 'Africa/Nairobi', label: 'East Africa Time (UTC+3)' },
    { value: 'Africa/Lagos', label: 'West Africa Time (UTC+1)' },
    { value: 'Africa/Cairo', label: 'Egypt Time (UTC+2)' },
    { value: 'Africa/Johannesburg', label: 'South Africa Time (UTC+2)' },
    { value: 'UTC', label: 'UTC' },
  ];

  dateFormats = [
    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
  ];

  currencies = [
    { value: 'KES', label: 'KES - Kenyan Shilling' },
    { value: 'UGX', label: 'UGX - Ugandan Shilling' },
    { value: 'TZS', label: 'TZS - Tanzanian Shilling' },
    { value: 'NGN', label: 'NGN - Nigerian Naira' },
    { value: 'ZAR', label: 'ZAR - South African Rand' },
    { value: 'USD', label: 'USD - US Dollar' },
    { value: 'GBP', label: 'GBP - British Pound' },
  ];

  months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  constructor(
    private settingsService: SystemSettingsService,
    private themeService: ThemeService,
  ) {}

  ngOnInit() {
    this.themeService.darkMode$.subscribe(d => (this.darkMode = d));
    this.loadSettings();
  }

  private getDefaults(): SystemSettings {
    return {
      schoolName: '', schoolMotto: '', schoolEmail: '', schoolPhone: '',
      schoolAddress: '', schoolWebsite: '', schoolLogo: '',
      postalCode: '', county: '', country: 'Kenya',
      language: 'en', timezone: 'Africa/Nairobi', dateFormat: 'DD/MM/YYYY',
      currency: 'KES', academicYearStart: 'January', termsPerYear: 3,
      enableNotifications: false,
      paymentMethods: [
        { name: 'M-Pesa', enabled: false, accountNumber: '', accountName: '', bankName: '', paybillNumber: '', instructions: '' },
        { name: 'Bank Transfer', enabled: false, accountNumber: '', accountName: '', bankName: '', paybillNumber: '', instructions: '' },
        { name: 'Cash', enabled: false, accountNumber: '', accountName: '', bankName: '', paybillNumber: '', instructions: '' },
        { name: 'Cheque', enabled: false, accountNumber: '', accountName: '', bankName: '', paybillNumber: '', instructions: '' },
      ],
    };
  }

  private loadSettings() {
    this.loading = true;
    this.settingsService.getSettings().subscribe({
      next: s => {
        if (s) {
          this.settings = { ...this.getDefaults(), ...s };
          if (!s.paymentMethods || s.paymentMethods.length === 0) {
            this.settings.paymentMethods = this.getDefaults().paymentMethods;
          }
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  save() {
    this.saving = true;
    this.clearMessages();
    this.settingsService.updateSettings(this.settings).subscribe({
      next: s => {
        if (s) this.settings = { ...this.getDefaults(), ...s };
        this.saving = false;
        this.successMessage = 'Settings saved successfully.';
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Failed to save settings. Please try again.';
      },
    });
  }

  addPaymentMethod() {
    this.settings.paymentMethods.push({
      name: '', enabled: false, accountNumber: '', accountName: '',
      bankName: '', paybillNumber: '', instructions: '',
    });
  }

  removePaymentMethod(index: number) {
    this.settings.paymentMethods.splice(index, 1);
  }

  private clearMessages() {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
