import {
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
  IsBoolean,
  IsArray,
  IsNumber,
  IsMongoId,
  ValidateNested,
  MaxLength,
  Min,
  Max,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  EventType,
  EventVisibility,
  EventStatus,
  RecurrencePattern,
  TargetAudience,
} from '../entities/event.schema';

export class EventLocationDto {
  @IsString()
  @IsOptional()
  @MaxLength(200)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  address?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  room?: string;

  @IsBoolean()
  @IsOptional()
  isOnline?: boolean;

  @IsString()
  @IsOptional()
  meetingLink?: string;
}

export class EventAttachmentDto {
  @IsString()
  @MaxLength(200)
  name!: string;

  @IsString()
  url!: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsNumber()
  @IsOptional()
  size?: number;
}

export class RecurrenceConfigDto {
  @IsEnum(RecurrencePattern)
  pattern!: RecurrencePattern;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(12)
  interval?: number;

  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  daysOfWeek?: number[];

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(365)
  occurrences?: number;
}

export class EventReminderDto {
  @IsNumber()
  @Min(0)
  @Max(10080) // up to 1 week
  minutesBefore!: number;

  @IsEnum(['email', 'notification', 'sms'])
  type!: string;
}

export class CreateEventDto {
  @IsString()
  @MaxLength(200)
  title!: string;

  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description?: string;

  @IsEnum(EventType)
  eventType!: EventType;

  @IsEnum(EventStatus)
  @IsOptional()
  status?: EventStatus;

  @IsEnum(EventVisibility)
  @IsOptional()
  visibility?: EventVisibility;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsBoolean()
  @IsOptional()
  isAllDay?: boolean;

  @IsString()
  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'startTime must be in HH:mm format' })
  startTime?: string;

  @IsString()
  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'endTime must be in HH:mm format' })
  endTime?: string;

  @IsMongoId()
  @IsOptional()
  academicYearId?: string;

  @IsString()
  @IsOptional()
  term?: string;

  @ValidateNested()
  @Type(() => EventLocationDto)
  @IsOptional()
  location?: EventLocationDto;

  @IsArray()
  @IsEnum(TargetAudience, { each: true })
  @IsOptional()
  targetAudiences?: TargetAudience[];

  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  targetClasses?: string[];

  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  targetGrades?: string[];

  @ValidateNested()
  @Type(() => RecurrenceConfigDto)
  @IsOptional()
  recurrence?: RecurrenceConfigDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EventAttachmentDto)
  @IsOptional()
  attachments?: EventAttachmentDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EventReminderDto)
  @IsOptional()
  reminders?: EventReminderDto[];

  @IsString()
  @IsOptional()
  @Matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, { message: 'color must be a valid hex color' })
  color?: string;

  @IsString()
  @IsOptional()
  icon?: string;

  @IsMongoId()
  @IsOptional()
  organizer?: string;

  @IsBoolean()
  @IsOptional()
  requiresRsvp?: boolean;

  @IsNumber()
  @IsOptional()
  @Min(1)
  maxParticipants?: number;

  @IsEnum(['low', 'medium', 'high'])
  @IsOptional()
  priority?: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  internalNotes?: string;
}
