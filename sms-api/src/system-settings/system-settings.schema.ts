import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class SystemSettings extends Document {
  @Prop({ required: true })
  organizationId: string;

  @Prop({ default: false })
  enableNotifications: boolean;

  @Prop({ default: false })
  maintenanceMode: boolean;

  @Prop({ default: '' })
  maintenanceMessage: string;

  // Add more settings as needed
}

export const SystemSettingsSchema = SchemaFactory.createForClass(SystemSettings);
