import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type EventDocument = SchoolEvent & Document;

@Schema()
export class SchoolEvent {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Organization', index: true })
  organizationId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'OrganizationBranch', index: true })
  branchId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  title!: string;

  @Prop({ required: false })
  description?: string;

  @Prop({ enum: ['academic', 'holiday', 'meeting', 'sports', 'exam', 'other'], required: true })
  eventType!: string;

  @Prop({ required: true })
  startDate!: Date;

  @Prop({ required: true })
  endDate!: Date;

  @Prop({ default: true })
  isAllDay!: boolean;

  @Prop({ required: false })
  academicYear?: string;

  @Prop({ required: false })
  term?: string;

  @Prop({ default: false })
  isDeleted?: boolean;
}

export const SchoolEventSchema = SchemaFactory.createForClass(SchoolEvent);
SchoolEventSchema.set('timestamps', true);
SchoolEventSchema.index({ organizationId: 1, branchId: 1, startDate: 1 });
