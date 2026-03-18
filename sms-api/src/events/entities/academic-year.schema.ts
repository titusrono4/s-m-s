import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type AcademicYearDocument = AcademicYear & Document;

@Schema({ _id: false })
export class Term {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  startDate!: Date;

  @Prop({ required: true })
  endDate!: Date;
}

@Schema()
export class AcademicYear {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Organization', index: true })
  organizationId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'OrganizationBranch', index: true })
  branchId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  startDate!: Date;

  @Prop({ required: true })
  endDate!: Date;

  @Prop({ type: [Term], default: [] })
  terms!: Term[];

  @Prop({ default: false })
  isCurrent!: boolean;

  @Prop({ default: false })
  isDeleted?: boolean;
}

export const AcademicYearSchema = SchemaFactory.createForClass(AcademicYear);
AcademicYearSchema.set('timestamps', true);
AcademicYearSchema.index({ organizationId: 1, branchId: 1, name: 1 }, { unique: true });
