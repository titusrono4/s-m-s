import { Controller, Get, Put, Body } from '@nestjs/common';
import { MaintenanceService } from './maintenance.service';

@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Get('status')
  async getStatus() {
    return this.maintenanceService.getStatus();
  }

  @Put('enable')
  async enable(@Body('message') message: string) {
    return this.maintenanceService.enable(message);
  }

  @Put('disable')
  async disable() {
    return this.maintenanceService.disable();
  }
}
