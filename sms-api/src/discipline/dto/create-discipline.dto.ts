import { IsMongoId, IsDateString, IsEnum, IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateDisciplineDto {
  @IsEnum(['student', 'staff'])
  subjectType!: string;

  @IsMongoId()
  @IsOptional()
  studentId?: string;

  @IsMongoId()
  @IsOptional()
  staffId?: string;

  @IsMongoId()
  @IsOptional()
  classId?: string;

  @IsMongoId()
  @IsOptional()
  departmentId?: string;

  @IsDateString()
  incidentDate!: string;

  @IsEnum([
    'tardiness', 'truancy', 'fighting', 'bullying', 'cheating', 'vandalism',
    'insubordination', 'dress_code', 'harassment', 'misconduct', 'policy_violation',
    'unprofessional_conduct', 'negligence', 'other'
  ])
  incidentType!: string;

  @IsString()
  description!: string;

  @IsEnum(['minor', 'moderate', 'major', 'critical'])
  severity!: string;

  @IsEnum([
    'verbal_warning', 'written_warning', 'detention', 'suspension', 'expulsion',
    'parent_meeting', 'counseling', 'probation', 'termination', 'fine', 'other'
  ])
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

  @IsString()
  @IsOptional()
  resolutionNotes?: string;
}
