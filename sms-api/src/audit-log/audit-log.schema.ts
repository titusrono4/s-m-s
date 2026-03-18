import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class AuditLog extends Document {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Organization', index: true })
  organizationId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'OrganizationBranch', index: true })
  branchId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  userId: string;

  @Prop({ default: '' })
  userName: string;

  @Prop({ default: '' })
  userRole: string;

  @Prop({ required: true })
  action: string;

  @Prop({ required: true, enum: ['success', 'failure'], default: 'success' })
  status: string;

  @Prop({ default: 200 })
  statusCode: number;

  @Prop({
    required: true,
    enum: [
      'auth', 'students', 'staff', 'classes', 'subjects', 'attendance',
      'performance', 'grading', 'exams', 'timetable', 'payments',
      'fee-structures', 'approvals', 'discipline', 'leaves', 'events',
      'academic-years', 'settings', 'maintenance', 'backup', 'notifications',
      'users', 'organizations', 'branches', 'other',
    ],
    default: 'other',
  })
  category: string;

  @Prop({ required: true })
  module: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ default: '' })
  resourceType: string;

  @Prop({ default: '' })
  resourceId: string;

  @Prop({ default: '' })
  ipAddress: string;

  @Prop({ default: '' })
  userAgent: string;

  @Prop({ type: Object, default: {} })
  details: Record<string, any>;

  @Prop({ default: '' })
  errorMessage: string;

  @Prop({ default: 0 })
  duration: number;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
AuditLogSchema.index({ organizationId: 1, branchId: 1, createdAt: -1 });
AuditLogSchema.index({ organizationId: 1, branchId: 1, category: 1 });
AuditLogSchema.index({ organizationId: 1, branchId: 1, status: 1 });
AuditLogSchema.index({ organizationId: 1, branchId: 1, userId: 1 });
