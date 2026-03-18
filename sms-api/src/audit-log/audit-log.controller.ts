import { Controller, Get, Post, Query, Param, Body, UseGuards } from '@nestjs/common';
import { AuditLogService } from './audit-log.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/roles.enum';

@Controller('organizations/:organizationId/branches/:branchId/audit-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.Admin, Role.SuperAdmin)
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Get()
  async getAll(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Query() query: any,
  ) {
    return this.auditLogService.findAll(organizationId, branchId, query);
  }

  @Get('stats')
  async getStats(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
  ) {
    return this.auditLogService.getStats(organizationId, branchId);
  }

  @Post('cleanup')
  async cleanup(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Body('retentionDays') retentionDays: number,
  ) {
    return this.auditLogService.cleanup(organizationId, branchId, retentionDays || 90);
  }
}
