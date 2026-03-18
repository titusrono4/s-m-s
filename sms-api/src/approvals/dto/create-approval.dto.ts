import { IsString, IsOptional, IsArray, IsEnum, IsObject, IsMongoId, IsDateString, ValidateNested, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApprovalType, ApprovalPriority } from '../entities/approval.schema';

export class CreateApprovalStepDto {
  @IsEnum(['teacher', 'admin', 'super_admin'])
  role!: string;

  @IsString()
  @IsOptional()
  stepName?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  order?: number;
}

export class CreateApprovalDto {
  @IsEnum(ApprovalType)
  type!: string;

  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsMongoId()
  @IsOptional()
  entityId?: string;

  @IsString()
  @IsOptional()
  entityType?: string;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateApprovalStepDto)
  steps!: CreateApprovalStepDto[];

  @IsEnum(ApprovalPriority)
  @IsOptional()
  priority?: string;

  @IsDateString()
  @IsOptional()
  dueDate?: string;
}

export class ApproveRejectDto {
  @IsEnum(['approved', 'rejected'])
  action!: string;

  @IsString()
  @IsOptional()
  comment?: string;
}

export class CancelApprovalDto {
  @IsString()
  reason!: string;
}

export class ApprovalQueryDto {
  @IsEnum(ApprovalType)
  @IsOptional()
  type?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsEnum(ApprovalPriority)
  @IsOptional()
  priority?: string;

  @IsMongoId()
  @IsOptional()
  submittedBy?: string;

  @IsMongoId()
  @IsOptional()
  entityId?: string;

  @IsString()
  @IsOptional()
  entityType?: string;
}
