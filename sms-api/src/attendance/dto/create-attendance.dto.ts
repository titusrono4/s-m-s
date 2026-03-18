import { IsMongoId, IsDateString, IsArray, ValidateNested, IsEnum, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

class AttendanceRecordDto {
  @IsMongoId()
  studentId!: string;

  @IsEnum(['present', 'absent', 'late', 'excused'])
  status!: string;

  @IsString()
  @IsOptional()
  remarks?: string;
}

export class CreateAttendanceDto {
  @IsMongoId()
  classId!: string;

  @IsDateString()
  date!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttendanceRecordDto)
  records!: AttendanceRecordDto[];

  @IsMongoId()
  @IsOptional()
  takenBy?: string;
}
