import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MaintenanceStatus } from './maintenance.schema';

@Injectable()
export class MaintenanceService {
  constructor(@InjectModel(MaintenanceStatus.name) private maintenanceModel: Model<MaintenanceStatus>) {}

  async getStatus() {
    return this.maintenanceModel.findOne();
  }

  async enable(message = '') {
    return this.maintenanceModel.findOneAndUpdate({}, { enabled: true, message, enabledAt: new Date() }, { upsert: true, new: true });
  }

  async disable() {
    return this.maintenanceModel.findOneAndUpdate({}, { enabled: false, message: '', enabledAt: null }, { upsert: true, new: true });
  }
}
