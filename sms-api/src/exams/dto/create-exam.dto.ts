import { IsString, IsOptional, IsEnum, IsDateString, IsArray, ValidateNested, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';

class ExamScheduleEntryDto {
  @IsDateString()
  date!: string;

  @IsString()
  startTime!: string;

  @IsString()
  endTime!: string;

  @IsMongoId()
  subjectId!: string;

  @IsMongoId()
  classId!: string;

  @IsString()
  @IsOptional()
  room?: string;
}

export class CreateExamDto {
  @IsString()
  name!: string;

  @IsString()
  academicYear!: string;

  @IsEnum(['Term 1', 'Term 2', 'Term 3'])
  term!: string;

  @IsEnum(['CAT 1', 'CAT 2', 'Mid-Term', 'End-Term', 'Final'])
  examType!: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExamScheduleEntryDto)
  @IsOptional()
  schedule?: ExamScheduleEntryDto[];
}
