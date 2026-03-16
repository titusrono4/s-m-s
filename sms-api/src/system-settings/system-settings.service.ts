import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SystemSettings } from './system-settings.schema';

@Injectable()
export class SystemSettingsService {
  constructor(@InjectModel(SystemSettings.name) private settingsModel: Model<SystemSettings>) {}

  async getSettings(organizationId: string) {
    return this.settingsModel.findOne({ organizationId });
  }

  async updateSettings(organizationId: string, update: Partial<SystemSettings>) {
    return this.settingsModel.findOneAndUpdate({ organizationId }, update, { new: true, upsert: true });
  }
}
