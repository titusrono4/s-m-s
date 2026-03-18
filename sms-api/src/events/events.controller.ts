import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EventsService, EventFilters, CalendarRange } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/roles.enum';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { EventStatus, EventType } from './entities/event.schema';

@Controller('organizations/:organizationId/branches/:branchId/events')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @Roles(Role.Admin, Role.SuperAdmin)
  create(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Body() dto: CreateEventDto,
    @CurrentUser('_id') userId: string,
  ) {
    return this.eventsService.create(organizationId, branchId, dto, userId);
  }

  @Get()
  findAll(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Query('eventType') eventType?: EventType,
    @Query('status') status?: EventStatus,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('academicYearId') academicYearId?: string,
    @Query('term') term?: string,
    @Query('visibility') visibility?: string,
    @Query('priority') priority?: string,
    @Query('search') search?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
  ) {
    const filters: EventFilters = {
      eventType,
      status,
      dateFrom,
      dateTo,
      academicYearId,
      term,
      visibility,
      priority,
      search,
    };
    return this.eventsService.findAll(organizationId, branchId, filters, page, limit);
  }

  @Get('stats')
  getStats(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
  ) {
    return this.eventsService.getStats(organizationId, branchId);
  }

  @Get('calendar')
  getCalendarEvents(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Query('year', ParseIntPipe) year: number,
    @Query('month', ParseIntPipe) month: number,
  ) {
    const range: CalendarRange = { year, month: month - 1 }; // Convert to 0-indexed month
    return this.eventsService.getCalendarEvents(organizationId, branchId, range);
  }

  @Get('week')
  getWeekEvents(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Query('weekStart') weekStart: string,
  ) {
    return this.eventsService.getWeekEvents(organizationId, branchId, new Date(weekStart));
  }

  @Get('today')
  getTodayEvents(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
  ) {
    return this.eventsService.getTodayEvents(organizationId, branchId);
  }

  @Get('upcoming')
  getUpcomingEvents(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
  ) {
    return this.eventsService.getUpcomingEvents(organizationId, branchId, days, limit);
  }

  @Get('academic-year/:academicYearId')
  getEventsByAcademicYear(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Param('academicYearId') academicYearId: string,
  ) {
    return this.eventsService.getEventsByAcademicYear(organizationId, branchId, academicYearId);
  }

  @Get('class/:classId')
  getEventsByClass(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Param('classId') classId: string,
  ) {
    return this.eventsService.getEventsByClass(organizationId, branchId, classId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  @Put(':id')
  @Roles(Role.Admin, Role.SuperAdmin)
  update(@Param('id') id: string, @Body() dto: UpdateEventDto) {
    return this.eventsService.update(id, dto);
  }

  @Patch(':id/status')
  @Roles(Role.Admin, Role.SuperAdmin)
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: EventStatus,
  ) {
    return this.eventsService.updateStatus(id, status);
  }

  @Delete(':id')
  @Roles(Role.Admin, Role.SuperAdmin)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.eventsService.remove(id);
  }

  @Delete(':id/series')
  @Roles(Role.Admin, Role.SuperAdmin)
  removeRecurringSeries(@Param('id') id: string) {
    return this.eventsService.removeRecurringSeries(id);
  }

  // RSVP endpoints
  @Post(':id/rsvp')
  addParticipant(
    @Param('id') eventId: string,
    @CurrentUser('_id') userId: string,
  ) {
    return this.eventsService.addParticipant(eventId, userId);
  }

  @Delete(':id/rsvp')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeParticipant(
    @Param('id') eventId: string,
    @CurrentUser('_id') userId: string,
  ) {
    return this.eventsService.removeParticipant(eventId, userId);
  }

  @Get(':id/participants')
  getParticipants(@Param('id') eventId: string) {
    return this.eventsService.getParticipants(eventId);
  }

  // Conflict detection
  @Post('check-conflicts')
  @Roles(Role.Admin, Role.SuperAdmin)
  checkConflicts(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Body() body: { startDate: string; endDate: string; excludeEventId?: string },
  ) {
    return this.eventsService.checkConflicts(
      organizationId,
      branchId,
      new Date(body.startDate),
      new Date(body.endDate),
      body.excludeEventId,
    );
  }

  // Bulk operations
  @Patch('bulk/status')
  @Roles(Role.Admin, Role.SuperAdmin)
  bulkUpdateStatus(@Body() body: { eventIds: string[]; status: EventStatus }) {
    return this.eventsService.bulkUpdateStatus(body.eventIds, body.status);
  }

  @Delete('bulk')
  @Roles(Role.Admin, Role.SuperAdmin)
  bulkDelete(@Body() body: { eventIds: string[] }) {
    return this.eventsService.bulkDelete(body.eventIds);
  }
}
