import { Controller, Get, Post, Patch, Delete, Param, Body, Query, Request, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('organizations/:organizationId/branches/:branchId/notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  async create(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Body() body: { userId: string; title: string; message: string; type?: string; category?: string; link?: string },
    @Request() req: any,
  ) {
    return this.notificationsService.create({
      organizationId,
      branchId,
      userId: body.userId || req.user._id,
      title: body.title,
      message: body.message,
      type: body.type as any,
      category: body.category as any,
      link: body.link,
    });
  }

  @Get()
  async getAll(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Request() req: any,
    @Query('category') category?: string,
    @Query('read') read?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.notificationsService.getAll(organizationId, branchId, req.user._id, {
      category,
      read,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get('unread-count')
  async getUnreadCount(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Request() req: any,
  ) {
    return this.notificationsService.getUnreadCount(organizationId, branchId, req.user._id);
  }

  @Get('recent')
  async getRecent(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Request() req: any,
    @Query('limit') limit?: string,
  ) {
    return this.notificationsService.getRecent(organizationId, branchId, req.user._id, limit ? parseInt(limit, 10) : 5);
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(id);
  }

  @Patch('mark-all-read')
  async markAllAsRead(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Request() req: any,
  ) {
    return this.notificationsService.markAllAsRead(organizationId, branchId, req.user._id);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.notificationsService.delete(id);
  }

  @Delete()
  async deleteAllRead(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Request() req: any,
  ) {
    return this.notificationsService.deleteAll(organizationId, branchId, req.user._id);
  }
}
