import { Controller, Get, Put, Body, Param } from '@nestjs/common';
import { SystemSettingsService } from './system-settings.service';

@Controller('system-settings')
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
