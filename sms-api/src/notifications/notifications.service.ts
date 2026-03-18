import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationType, NotificationCategory } from './notification.schema';

@Injectable()
export class NotificationsService {
  constructor(@InjectModel(Notification.name) private notificationModel: Model<Notification>) {}

  async create(data: {
    organizationId: string;
    branchId: string;
    userId: string;
    title: string;
    message: string;
    type?: NotificationType;
    category?: NotificationCategory;
    link?: string;
  }) {
    return this.notificationModel.create(data);
  }

  async getAll(organizationId: string, branchId: string, userId: string, query: {
    category?: string;
    read?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const filter: any = { organizationId, branchId, userId };
    if (query.category) filter.category = query.category;
    if (query.read === 'true') filter.read = true;
    if (query.read === 'false') filter.read = false;

    const page = query.page || 1;
    const limit = query.limit || 50;
    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      this.notificationModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      this.notificationModel.countDocuments(filter),
      this.notificationModel.countDocuments({ organizationId, branchId, userId, read: false }),
    ]);

    return { notifications, total, unreadCount, page, limit };
  }

  async getUnreadCount(organizationId: string, branchId: string, userId: string) {
    const count = await this.notificationModel.countDocuments({ organizationId, branchId, userId, read: false });
    return { count };
  }

  async getRecent(organizationId: string, branchId: string, userId: string, limit = 5) {
    return this.notificationModel
      .find({ organizationId, branchId, userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  }

  async markAsRead(id: string) {
    return this.notificationModel.findByIdAndUpdate(id, { read: true, readAt: new Date() }, { new: true });
  }

  async markAllAsRead(organizationId: string, branchId: string, userId: string) {
    await this.notificationModel.updateMany(
      { organizationId, branchId, userId, read: false },
      { read: true, readAt: new Date() },
    );
    return { success: true };
  }

  async delete(id: string) {
    return this.notificationModel.findByIdAndDelete(id);
  }

  async deleteAll(organizationId: string, branchId: string, userId: string) {
    await this.notificationModel.deleteMany({ organizationId, branchId, userId, read: true });
    return { success: true };
  }
}
