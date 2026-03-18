import { IsString, IsOptional, IsEnum, IsDateString, IsBoolean } from 'class-validator';

export class CreateEventDto {
  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(['academic', 'holiday', 'meeting', 'sports', 'exam', 'other'])
  eventType!: string;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsBoolean()
  @IsOptional()
  isAllDay?: boolean;

  @IsString()
  @IsOptional()
  academicYear?: string;

  @IsString()
  @IsOptional()
  term?: string;
}
