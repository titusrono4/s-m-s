import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type DisciplineDocument = Discipline & Document;

@Schema()
export class Discipline {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Organization', index: true })
  organizationId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'OrganizationBranch', index: true })
  branchId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Student' })
  studentId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Class' })
  classId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  incidentDate!: Date;

  @Prop({
    enum: ['tardiness', 'truancy', 'fighting', 'bullying', 'cheating', 'vandalism', 'insubordination', 'dress_code', 'other'],
    required: true,
  })
  incidentType!: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ enum: ['minor', 'moderate', 'major', 'critical'], required: true })
  severity!: string;

  @Prop({
    enum: ['verbal_warning', 'written_warning', 'detention', 'suspension', 'expulsion', 'parent_meeting', 'counseling', 'other'],
    required: true,
  })
  actionTaken!: string;

  @Prop({ required: false })
  actionDetails?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  reportedBy?: MongooseSchema.Types.ObjectId;

  @Prop({ default: false })
  parentNotified!: boolean;

  @Prop({ default: false })
  resolved!: boolean;

  @Prop({ default: false })
  isDeleted?: boolean;
}

export const DisciplineSchema = SchemaFactory.createForClass(Discipline);
DisciplineSchema.set('timestamps', true);
DisciplineSchema.index({ organizationId: 1, branchId: 1, studentId: 1 });
DisciplineSchema.index({ organizationId: 1, branchId: 1, classId: 1 });
