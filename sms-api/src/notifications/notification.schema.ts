import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export enum NotificationType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
}

export enum NotificationCategory {
  SYSTEM = 'system',
  ACADEMIC = 'academic',
  ATTENDANCE = 'attendance',
  PAYMENT = 'payment',
  DISCIPLINE = 'discipline',
  LEAVE = 'leave',
  EXAM = 'exam',
  STAFF = 'staff',
  EVENT = 'event',
  APPROVAL = 'approval',
}

@Schema({ timestamps: true })
export class Notification extends Document {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Organization', index: true })
  organizationId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'OrganizationBranch', index: true })
  branchId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  message: string;

  @Prop({ type: String, enum: NotificationType, default: NotificationType.INFO })
  type: NotificationType;

  @Prop({ type: String, enum: NotificationCategory, default: NotificationCategory.SYSTEM })
  category: NotificationCategory;

  @Prop({ default: false, index: true })
  read: boolean;

  @Prop({ default: null })
  readAt?: Date;

  @Prop({ default: '' })
  link: string;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
NotificationSchema.index({ organizationId: 1, branchId: 1, userId: 1, read: 1, createdAt: -1 });
