import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SystemSettings } from './system-settings.schema';

@Injectable()
export class SystemSettingsService {
  constructor(
    @InjectModel(SystemSettings.name) private settingsModel: Model<SystemSettings>,
    @InjectModel('Organization') private organizationModel: Model<any>,
    @InjectModel('OrganizationBranch') private branchModel: Model<any>,
  ) {}

  async getSettings(organizationId: string, branchId: string) {
    const filter = { organizationId, branchId } as any;
    const existing = await this.settingsModel.findOne(filter);
    if (existing) return existing;

    // No settings yet — pre-populate from organization and branch data
    const [org, branch] = await Promise.all([
      this.organizationModel.findById(organizationId).lean(),
      this.branchModel.findById(branchId).lean(),
    ]);

    return {
      organizationId,
      branchId,
      schoolName: branch?.name || org?.name || '',
      schoolMotto: '',
      schoolEmail: branch?.email || org?.email || '',
      schoolPhone: branch?.phone || org?.phone || '',
      schoolAddress: branch?.address || org?.address || '',
      schoolWebsite: '',
      schoolLogo: '',
      postalCode: '',
      county: '',
      country: 'Kenya',
      language: 'en',
      timezone: 'Africa/Nairobi',
      dateFormat: 'DD/MM/YYYY',
      currency: 'KES',
      academicYearStart: 'January',
      termsPerYear: 3,
      enableNotifications: false,
      paymentMethods: [
        { name: 'M-Pesa', enabled: false, accountNumber: '', accountName: '', bankName: '', paybillNumber: '', instructions: '' },
        { name: 'Bank Transfer', enabled: false, accountNumber: '', accountName: '', bankName: '', paybillNumber: '', instructions: '' },
        { name: 'Cash', enabled: false, accountNumber: '', accountName: '', bankName: '', paybillNumber: '', instructions: '' },
        { name: 'Cheque', enabled: false, accountNumber: '', accountName: '', bankName: '', paybillNumber: '', instructions: '' },
      ],
    };
  }

  async updateSettings(organizationId: string, branchId: string, update: Partial<SystemSettings>) {
    const filter = { organizationId, branchId } as any;
    return this.settingsModel.findOneAndUpdate(
      filter,
      { ...update, organizationId, branchId },
      { new: true, upsert: true },
    );
  }
}
