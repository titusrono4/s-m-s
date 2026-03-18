import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ _id: false })
export class PaymentMethod {
  @Prop({ required: true })
  name: string;

  @Prop({ default: false })
  enabled: boolean;

  @Prop({ default: '' })
  accountNumber: string;

  @Prop({ default: '' })
  accountName: string;

  @Prop({ default: '' })
  bankName: string;

  @Prop({ default: '' })
  paybillNumber: string;

  @Prop({ default: '' })
  instructions: string;
}

export const PaymentMethodSchema = SchemaFactory.createForClass(PaymentMethod);

@Schema({ timestamps: true })
export class SystemSettings extends Document {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Organization', index: true })
  organizationId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'OrganizationBranch', index: true })
  branchId: MongooseSchema.Types.ObjectId;

  // ── School Details ──
  @Prop({ default: '' })
  schoolName: string;

  @Prop({ default: '' })
  schoolMotto: string;

  @Prop({ default: '' })
  schoolEmail: string;

  @Prop({ default: '' })
  schoolPhone: string;

  @Prop({ default: '' })
  schoolAddress: string;

  @Prop({ default: '' })
  schoolWebsite: string;

  @Prop({ default: '' })
  schoolLogo: string;

  @Prop({ default: '' })
  postalCode: string;

  @Prop({ default: '' })
  county: string;

  @Prop({ default: '' })
  country: string;

  // ── General Settings ──
  @Prop({ default: 'en' })
  language: string;

  @Prop({ default: 'Africa/Nairobi' })
  timezone: string;

  @Prop({ default: 'DD/MM/YYYY' })
  dateFormat: string;

  @Prop({ default: 'KES' })
  currency: string;

  @Prop({ default: 'September' })
  academicYearStart: string;

  @Prop({ default: 3 })
  termsPerYear: number;

  @Prop({ default: false })
  enableNotifications: boolean;

  // ── Payment Methods ──
  @Prop({ type: [PaymentMethodSchema], default: [] })
  paymentMethods: PaymentMethod[];
}

export const SystemSettingsSchema = SchemaFactory.createForClass(SystemSettings);
SystemSettingsSchema.index({ organizationId: 1, branchId: 1 }, { unique: true });
