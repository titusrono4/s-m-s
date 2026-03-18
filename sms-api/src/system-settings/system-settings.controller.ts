import { Controller, Get, Put, Body, Param, UseGuards } from '@nestjs/common';
import { SystemSettingsService } from './system-settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/roles.enum';

@Controller('system-settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.Admin, Role.SuperAdmin)
export class SystemSettingsController {
  constructor(private readonly settingsService: SystemSettingsService) {}

  @Get(':organizationId')
  async getSettings(@Param('organizationId') organizationId: string) {
    return this.settingsService.getSettings(organizationId);
  }

  @Put(':organizationId')
  async updateSettings(@Param('organizationId') organizationId: string, @Body() update: any) {
    return this.settingsService.updateSettings(organizationId, update);
  }
}
