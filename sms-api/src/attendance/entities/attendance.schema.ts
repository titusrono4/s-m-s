import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type AttendanceDocument = Attendance & Document;

@Schema({ _id: false })
export class AttendanceRecord {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Student' })
  studentId!: MongooseSchema.Types.ObjectId;

  @Prop({ enum: ['present', 'absent', 'late', 'excused'], required: true })
  status!: string;

  @Prop({ required: false })
  remarks?: string;
}

@Schema()
export class Attendance {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Organization', index: true })
  organizationId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'OrganizationBranch', index: true })
  branchId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Class' })
  classId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  date!: Date;

  @Prop({ type: [AttendanceRecord], default: [] })
  records!: AttendanceRecord[];

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  takenBy?: MongooseSchema.Types.ObjectId;

  @Prop({ default: false })
  isDeleted?: boolean;
}

export const AttendanceSchema = SchemaFactory.createForClass(Attendance);
AttendanceSchema.set('timestamps', true);
AttendanceSchema.index({ organizationId: 1, branchId: 1, classId: 1, date: 1 }, { unique: true });
