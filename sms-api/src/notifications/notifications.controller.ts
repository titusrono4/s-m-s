import { Controller, Get, Post, Patch, Param, Body, Request } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  async create(@Body('message') message: string, @Request() req: any) {
    return this.notificationsService.create(req.user._id, message);
  }

  @Get()
  async getAll(@Request() req: any) {
    return this.notificationsService.getAll(req.user._id);
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(id);
  }
}
