import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type ExamDocument = Exam & Document;

@Schema({ _id: false })
export class ExamScheduleEntry {
  @Prop({ required: true })
  date!: Date;

  @Prop({ required: true })
  startTime!: string;

  @Prop({ required: true })
  endTime!: string;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Subject' })
  subjectId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Class' })
  classId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: false })
  room?: string;
}

@Schema()
export class Exam {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Organization', index: true })
  organizationId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'OrganizationBranch', index: true })
  branchId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  academicYear!: string;

  @Prop({ required: true, enum: ['Term 1', 'Term 2', 'Term 3'] })
  term!: string;

  @Prop({ required: true, enum: ['CAT 1', 'CAT 2', 'Mid-Term', 'End-Term', 'Final'] })
  examType!: string;

  @Prop({ required: false })
  startDate?: Date;

  @Prop({ required: false })
  endDate?: Date;

  @Prop({ type: [ExamScheduleEntry], default: [] })
  schedule!: ExamScheduleEntry[];

  @Prop({ enum: ['scheduled', 'in_progress', 'completed', 'cancelled'], default: 'scheduled' })
  status!: string;

  @Prop({ default: false })
  isDeleted?: boolean;
}

export const ExamSchema = SchemaFactory.createForClass(Exam);
ExamSchema.set('timestamps', true);
ExamSchema.index({ organizationId: 1, branchId: 1, name: 1, academicYear: 1, term: 1 }, { unique: true });
