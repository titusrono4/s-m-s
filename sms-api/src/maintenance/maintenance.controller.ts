import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { MaintenanceService } from './maintenance.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/roles.enum';

@Controller('maintenance')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.Admin, Role.SuperAdmin)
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
