import { IsMongoId, IsDateString, IsEnum, IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateDisciplineDto {
  @IsMongoId()
  studentId!: string;

  @IsMongoId()
  classId!: string;

  @IsDateString()
  incidentDate!: string;

  @IsEnum(['tardiness', 'truancy', 'fighting', 'bullying', 'cheating', 'vandalism', 'insubordination', 'dress_code', 'other'])
  incidentType!: string;

  @IsString()
  description!: string;

  @IsEnum(['minor', 'moderate', 'major', 'critical'])
  severity!: string;

  @IsEnum(['verbal_warning', 'written_warning', 'detention', 'suspension', 'expulsion', 'parent_meeting', 'counseling', 'other'])
  actionTaken!: string;

  @IsString()
  @IsOptional()
  actionDetails?: string;

  @IsMongoId()
  @IsOptional()
  reportedBy?: string;

  @IsBoolean()
  @IsOptional()
  parentNotified?: boolean;

  @IsBoolean()
  @IsOptional()
  resolved?: boolean;
}
