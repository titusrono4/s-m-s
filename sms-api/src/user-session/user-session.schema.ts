import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class UserSession extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  loginAt: Date;

  @Prop()
  logoutAt?: Date;

  @Prop()
  ipAddress?: string;
}

export const UserSessionSchema = SchemaFactory.createForClass(UserSession);
