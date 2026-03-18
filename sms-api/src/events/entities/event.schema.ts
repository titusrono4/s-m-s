import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type EventDocument = SchoolEvent & Document;

export enum EventType {
  Academic = 'academic',
  Holiday = 'holiday',
  Meeting = 'meeting',
  Sports = 'sports',
  Exam = 'exam',
  Cultural = 'cultural',
  ParentMeeting = 'parent_meeting',
  StaffMeeting = 'staff_meeting',
  Workshop = 'workshop',
  FieldTrip = 'field_trip',
  Other = 'other',
}

export enum EventVisibility {
  Public = 'public',
  Private = 'private',
  Internal = 'internal',
}

export enum EventStatus {
  Scheduled = 'scheduled',
  Ongoing = 'ongoing',
  Completed = 'completed',
  Cancelled = 'cancelled',
  Postponed = 'postponed',
}

export enum RecurrencePattern {
  None = 'none',
  Daily = 'daily',
  Weekly = 'weekly',
  BiWeekly = 'biweekly',
  Monthly = 'monthly',
  Yearly = 'yearly',
}

export enum TargetAudience {
  All = 'all',
  Students = 'students',
  Teachers = 'teachers',
  Parents = 'parents',
  Staff = 'staff',
  Admins = 'admins',
}

@Schema({ _id: false })
export class EventLocation {
  @Prop({ required: false })
  name?: string;

  @Prop({ required: false })
  address?: string;

  @Prop({ required: false })
  room?: string;

  @Prop({ required: false })
  isOnline?: boolean;

  @Prop({ required: false })
  meetingLink?: string;
}

@Schema({ _id: false })
export class EventAttachment {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  url!: string;

  @Prop({ required: false })
  type?: string;

  @Prop({ required: false })
  size?: number;
}

@Schema({ _id: false })
export class RecurrenceConfig {
  @Prop({ enum: RecurrencePattern, default: RecurrencePattern.None })
  pattern!: RecurrencePattern;

  @Prop({ required: false })
  interval?: number; // e.g., every 2 weeks

  @Prop({ type: [Number], required: false })
  daysOfWeek?: number[]; // 0=Sun, 1=Mon, etc.

  @Prop({ required: false })
  endDate?: Date;

  @Prop({ required: false })
  occurrences?: number; // number of times to repeat
}

@Schema({ _id: false })
export class EventReminder {
  @Prop({ required: true })
  minutesBefore!: number;

  @Prop({ enum: ['email', 'notification', 'sms'], required: true })
  type!: string;

  @Prop({ default: false })
  sent?: boolean;
}

@Schema({ timestamps: true })
export class SchoolEvent {
  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Organization', index: true })
  organizationId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'OrganizationBranch', index: true })
  branchId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 200 })
  title!: string;

  @Prop({ required: false, maxlength: 2000 })
  description?: string;

  @Prop({ enum: EventType, required: true, index: true })
  eventType!: EventType;

  @Prop({ enum: EventStatus, default: EventStatus.Scheduled, index: true })
  status!: EventStatus;

  @Prop({ enum: EventVisibility, default: EventVisibility.Public })
  visibility!: EventVisibility;

  @Prop({ required: true, index: true })
  startDate!: Date;

  @Prop({ required: true })
  endDate!: Date;

  @Prop({ default: true })
  isAllDay!: boolean;

  @Prop({ required: false })
  startTime?: string; // HH:mm format for non-all-day events

  @Prop({ required: false })
  endTime?: string; // HH:mm format for non-all-day events

  // Academic context
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'AcademicYear', required: false, index: true })
  academicYearId?: MongooseSchema.Types.ObjectId;

  @Prop({ required: false })
  term?: string;

  // Location
  @Prop({ type: EventLocation, required: false })
  location?: EventLocation;

  // Target audiences
  @Prop({ type: [String], enum: TargetAudience, default: [TargetAudience.All] })
  targetAudiences!: TargetAudience[];

  // Specific targeting (optional)
  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'Class', required: false })
  targetClasses?: MongooseSchema.Types.ObjectId[];

  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'Grade', required: false })
  targetGrades?: MongooseSchema.Types.ObjectId[];

  // Recurrence
  @Prop({ type: RecurrenceConfig, required: false })
  recurrence?: RecurrenceConfig;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'SchoolEvent', required: false })
  parentEventId?: MongooseSchema.Types.ObjectId; // For recurring event instances

  // Attachments
  @Prop({ type: [EventAttachment], default: [] })
  attachments!: EventAttachment[];

  // Reminders
  @Prop({ type: [EventReminder], default: [] })
  reminders!: EventReminder[];

  // UI customization
  @Prop({ required: false })
  color?: string; // Hex color for calendar display

  @Prop({ required: false })
  icon?: string; // Icon identifier

  // Organizer info
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: false })
  createdBy?: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: false })
  organizer?: MongooseSchema.Types.ObjectId;

  // Participation tracking
  @Prop({ default: false })
  requiresRsvp?: boolean;

  @Prop({ required: false })
  maxParticipants?: number;

  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'User', default: [] })
  participants?: MongooseSchema.Types.ObjectId[];

  // Priority/importance
  @Prop({ enum: ['low', 'medium', 'high'], default: 'medium' })
  priority!: string;

  // Notes (internal)
  @Prop({ required: false })
  internalNotes?: string;

  @Prop({ default: false })
  isDeleted?: boolean;
}

export const SchoolEventSchema = SchemaFactory.createForClass(SchoolEvent);

// Compound indexes for efficient queries
SchoolEventSchema.index({ organizationId: 1, branchId: 1, startDate: 1 });
SchoolEventSchema.index({ organizationId: 1, branchId: 1, eventType: 1, startDate: 1 });
SchoolEventSchema.index({ organizationId: 1, branchId: 1, academicYearId: 1 });
SchoolEventSchema.index({ organizationId: 1, branchId: 1, status: 1 });
SchoolEventSchema.index({ parentEventId: 1 });

// Virtual for duration in minutes
SchoolEventSchema.virtual('durationMinutes').get(function (this: EventDocument) {
  if (!this.startDate || !this.endDate) return 0;
  return Math.round((this.endDate.getTime() - this.startDate.getTime()) / (1000 * 60));
});

// Ensure virtuals are serialized
SchoolEventSchema.set('toJSON', { virtuals: true });
SchoolEventSchema.set('toObject', { virtuals: true });
