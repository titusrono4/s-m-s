import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, Document } from 'mongoose';
import { Notification, NotificationType, NotificationCategory } from './notification.schema';


@Injectable()
export class NotificationsService {
  constructor(@InjectModel(Notification.name) private notificationModel: Model<any>) {}

  async create(data: {
    organizationId: string | Types.ObjectId;
    branchId: string | Types.ObjectId;
    userId: string;
    title: string;
    message: string;
    type?: NotificationType;
    category?: NotificationCategory;
    link?: string;
  }) {
    return this.notificationModel.create({
      organizationId: typeof data.organizationId === 'string' ? new Types.ObjectId(data.organizationId) : data.organizationId,
      branchId: typeof data.branchId === 'string' ? new Types.ObjectId(data.branchId) : data.branchId,
      userId: data.userId,
      title: data.title,
      message: data.message,
      type: data.type,
      category: data.category,
      link: data.link,
    });
  }

  async getAll(organizationId: string, branchId: string, userId: string, query: {
    category?: string;
    read?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const filter: any = {
      organizationId: typeof organizationId === 'string' ? new Types.ObjectId(organizationId) : organizationId,
      branchId: typeof branchId === 'string' ? new Types.ObjectId(branchId) : branchId,
      userId,
    };
    if (query.category) filter.category = query.category;
    if (query.read === 'true') filter.read = true;
    if (query.read === 'false') filter.read = false;

    const page = query.page || 1;
    const limit = query.limit || 50;
    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      this.notificationModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      this.notificationModel.countDocuments(filter),
      this.notificationModel.countDocuments({
        organizationId: typeof organizationId === 'string' ? new Types.ObjectId(organizationId) : organizationId,
        branchId: typeof branchId === 'string' ? new Types.ObjectId(branchId) : branchId,
        userId,
        read: false,
      }),
    ]);

    return { notifications, total, unreadCount, page, limit };
  }

  async getUnreadCount(organizationId: string, branchId: string, userId: string) {
    const count = await this.notificationModel.countDocuments({
      organizationId: typeof organizationId === 'string' ? new Types.ObjectId(organizationId) : organizationId,
      branchId: typeof branchId === 'string' ? new Types.ObjectId(branchId) : branchId,
      userId,
      read: false,
    });
    return { count };
  }

  async getRecent(organizationId: string, branchId: string, userId: string, limit = 5) {
    return this.notificationModel
      .find({
        organizationId: typeof organizationId === 'string' ? new Types.ObjectId(organizationId) : organizationId,
        branchId: typeof branchId === 'string' ? new Types.ObjectId(branchId) : branchId,
        userId,
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  }

  async markAsRead(id: string) {
    return this.notificationModel.findByIdAndUpdate(id, { read: true, readAt: new Date() }, { new: true });
  }

  async markAllAsRead(organizationId: string, branchId: string, userId: string) {
    await this.notificationModel.updateMany(
      {
        organizationId: typeof organizationId === 'string' ? new Types.ObjectId(organizationId) : organizationId,
        branchId: typeof branchId === 'string' ? new Types.ObjectId(branchId) : branchId,
        userId,
        read: false,
      },
      { read: true, readAt: new Date() },
    );
    return { success: true };
  }

  async delete(id: string) {
    return this.notificationModel.findByIdAndDelete(id);
  }

  async deleteAll(organizationId: string, branchId: string, userId: string) {
    await this.notificationModel.deleteMany({
      organizationId: typeof organizationId === 'string' ? new Types.ObjectId(organizationId) : organizationId,
      branchId: typeof branchId === 'string' ? new Types.ObjectId(branchId) : branchId,
      userId,
      read: true,
    });
    return { success: true };
  }
}
