import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog } from './audit-log.schema';

@Injectable()
export class AuditLogService {
  constructor(@InjectModel(AuditLog.name) private auditLogModel: Model<AuditLog>) {}

  async create(log: Partial<AuditLog>) {
    return this.auditLogModel.create(log);
  }

  async findAll(filter = {}) {
    return this.auditLogModel.find(filter).sort({ createdAt: -1 }).exec();
  }
}
