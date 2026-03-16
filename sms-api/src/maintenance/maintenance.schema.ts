import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class MaintenanceStatus extends Document {
  @Prop({ default: false })
  enabled: boolean;

  @Prop({ default: '' })
  message: string;

  @Prop()
  enabledAt?: Date;
}

export const MaintenanceStatusSchema = SchemaFactory.createForClass(MaintenanceStatus);
