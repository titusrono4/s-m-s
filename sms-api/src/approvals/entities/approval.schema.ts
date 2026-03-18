import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type ApprovalDocument = Approval & Document;

export enum ApprovalType {
  RESULTS = 'results',
  REPORT = 'report',
  FEE_WAIVER = 'fee_waiver',
  STUDENT_TRANSFER = 'student_transfer',
  LEAVE_REQUEST = 'leave_request',
  DISCIPLINE_ACTION = 'discipline_action',
  OTHER = 'other',
}

export enum ApprovalStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export enum ApprovalPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum StepStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SKIPPED = 'skipped',
}

@Schema({ _id: false })
export class ApprovalStep {
  @Prop({ required: true, enum: ['teacher', 'admin', 'super_admin'] })
  role!: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: false })
  approvedBy?: MongooseSchema.Types.ObjectId;

  @Prop({ type: String, enum: StepStatus, default: StepStatus.PENDING })
  status!: string;

  @Prop({ required: false })
  comment?: string;

  @Prop({ required: false })
  actionDate?: Date;

  @Prop({ required: false })
  stepName?: string;

  @Prop({ required: false, default: 1 })
  order?: number;
}

export const ApprovalStepSchema = SchemaFactory.createForClass(ApprovalStep);

@Schema()
export class Approval {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Organization', index: true })
  organizationId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'OrganizationBranch', index: true })
  branchId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: String, enum: ApprovalType })
  type!: string;

  @Prop({ required: true })
  title!: string;

  @Prop({ required: false })
  description?: string;

  // Reference to the entity being approved (e.g., examId, studentId, leaveRequestId)
  @Prop({ type: MongooseSchema.Types.ObjectId, required: false, index: true })
  entityId?: MongooseSchema.Types.ObjectId;

  // The collection/model name of the entity (e.g., 'Exam', 'Student', 'Leave')
  @Prop({ required: false })
  entityType?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  submittedBy!: MongooseSchema.Types.ObjectId;

  @Prop({ type: Object, required: false })
  metadata?: Record<string, any>;

  @Prop({ type: [ApprovalStepSchema], default: [] })
  steps!: ApprovalStep[];

  @Prop({ required: true, default: 0 })
  currentStep!: number;

  @Prop({ type: String, enum: ApprovalStatus, default: ApprovalStatus.PENDING })
  status!: string;

  @Prop({ type: String, enum: ApprovalPriority, default: ApprovalPriority.NORMAL })
  priority!: string;

  @Prop({ required: false })
  dueDate?: Date;

  @Prop({ required: false })
  rejectionReason?: string;

  @Prop({ required: false })
  cancelledReason?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: false })
  cancelledBy?: MongooseSchema.Types.ObjectId;

  @Prop({ default: false })
  isDeleted?: boolean;
}

export const ApprovalSchema = SchemaFactory.createForClass(Approval);
ApprovalSchema.set('timestamps', true);
ApprovalSchema.index({ organizationId: 1, branchId: 1, status: 1 });
ApprovalSchema.index({ entityId: 1, entityType: 1 });
ApprovalSchema.index({ submittedBy: 1, status: 1 });
ApprovalSchema.index({ 'steps.role': 1, status: 1 });
