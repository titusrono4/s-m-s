import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog } from './audit-log.schema';

@Injectable()
export class AuditLogService {
  constructor(@InjectModel(AuditLog.name) private auditLogModel: Model<AuditLog>) {}

  async create(log: Partial<AuditLog>) {
    // Sanitize sensitive fields from details
    if (log.details) {
      const sanitized = { ...log.details };
      const sensitiveKeys = ['password', 'token', 'secret', 'authorization', 'cookie'];
      for (const key of Object.keys(sanitized)) {
        if (sensitiveKeys.some((s) => key.toLowerCase().includes(s))) {
          sanitized[key] = '[REDACTED]';
        }
      }
      if (sanitized.body) {
        const bodyClone = { ...sanitized.body };
        for (const key of Object.keys(bodyClone)) {
          if (sensitiveKeys.some((s) => key.toLowerCase().includes(s))) {
            bodyClone[key] = '[REDACTED]';
          }
        }
        sanitized.body = bodyClone;
      }
      log.details = sanitized;
    }
    return this.auditLogModel.create(log);
  }

  async findAll(
    organizationId: string,
    branchId: string,
    query: {
      page?: number;
      limit?: number;
      category?: string;
      status?: string;
      userId?: string;
      action?: string;
      search?: string;
      startDate?: string;
      endDate?: string;
    },
  ) {
    const filter: any = { organizationId, branchId };
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
    const skip = (page - 1) * limit;

    if (query.category) filter.category = query.category;
    if (query.status) filter.status = query.status;
    if (query.userId) filter.userId = query.userId;
    if (query.action) filter.action = query.action;

    if (query.search) {
      filter.$or = [
        { description: { $regex: query.search, $options: 'i' } },
        { module: { $regex: query.search, $options: 'i' } },
        { userName: { $regex: query.search, $options: 'i' } },
        { resourceType: { $regex: query.search, $options: 'i' } },
      ];
    }

    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
      if (query.endDate) filter.createdAt.$lte = new Date(query.endDate);
    }

    const [logs, total] = await Promise.all([
      this.auditLogModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.auditLogModel.countDocuments(filter),
    ]);

    return { logs, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getStats(organizationId: string, branchId: string) {
    const filter: any = { organizationId, branchId };
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [total, totalSuccess, totalFailure, last24hCount, last7dCount, categoryBreakdown] =
      await Promise.all([
        this.auditLogModel.countDocuments(filter),
        this.auditLogModel.countDocuments({ ...filter, status: 'success' }),
        this.auditLogModel.countDocuments({ ...filter, status: 'failure' }),
        this.auditLogModel.countDocuments({ ...filter, createdAt: { $gte: last24h } }),
        this.auditLogModel.countDocuments({ ...filter, createdAt: { $gte: last7d } }),
        this.auditLogModel.aggregate([
          { $match: filter },
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
      ]);

    return {
      total,
      totalSuccess,
      totalFailure,
      last24h: last24hCount,
      last7d: last7dCount,
      categoryBreakdown,
    };
  }

  async cleanup(organizationId: string, branchId: string, retentionDays: number) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - retentionDays);
    const result = await this.auditLogModel.deleteMany({
      organizationId,
      branchId,
      createdAt: { $lt: cutoff },
    } as any);
    return { deleted: result.deletedCount, cutoffDate: cutoff };
  }
}
