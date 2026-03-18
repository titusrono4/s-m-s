import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  SchoolEvent,
  EventDocument,
  EventStatus,
  RecurrencePattern,
  EventType,
} from './entities/event.schema';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

export interface EventFilters {
  eventType?: EventType | EventType[];
  status?: EventStatus | EventStatus[];
  dateFrom?: string;
  dateTo?: string;
  academicYearId?: string;
  term?: string;
  targetClasses?: string[];
  targetGrades?: string[];
  visibility?: string;
  priority?: string;
  search?: string;
}

export interface CalendarRange {
  year: number;
  month: number; // 0-11
}

export interface EventStats {
  total: number;
  byType: Record<string, number>;
  byStatus: Record<string, number>;
  upcoming: number;
  thisMonth: number;
  thisWeek: number;
}

@Injectable()
export class EventsService {
  constructor(@InjectModel(SchoolEvent.name) private eventModel: Model<EventDocument>) {}

  async create(
    organizationId: string,
    branchId: string,
    dto: CreateEventDto,
    userId?: string,
  ): Promise<EventDocument | EventDocument[]> {
    const eventData: any = {
      ...dto,
      organizationId: new Types.ObjectId(organizationId),
      branchId: new Types.ObjectId(branchId),
      createdBy: userId ? new Types.ObjectId(userId) : undefined,
    };

    // Convert ObjectId fields
    if (dto.academicYearId) {
      eventData.academicYearId = new Types.ObjectId(dto.academicYearId);
    }
    if (dto.organizer) {
      eventData.organizer = new Types.ObjectId(dto.organizer);
    }
    if (dto.targetClasses?.length) {
      eventData.targetClasses = dto.targetClasses.map((id) => new Types.ObjectId(id));
    }
    if (dto.targetGrades?.length) {
      eventData.targetGrades = dto.targetGrades.map((id) => new Types.ObjectId(id));
    }

    // Handle recurring events
    if (dto.recurrence && dto.recurrence.pattern !== RecurrencePattern.None) {
      return this.createRecurringEvents(eventData, dto.recurrence);
    }

    return this.eventModel.create(eventData);
  }

  private async createRecurringEvents(
    baseEventData: any,
    recurrence: CreateEventDto['recurrence'],
  ): Promise<EventDocument[]> {
    if (!recurrence) return [];

    const events: any[] = [];
    const startDate = new Date(baseEventData.startDate);
    const endDate = new Date(baseEventData.endDate);
    const duration = endDate.getTime() - startDate.getTime();

    const maxOccurrences = recurrence.occurrences || 52; // Default to 1 year of weekly events
    const recurrenceEndDate = recurrence.endDate
      ? new Date(recurrence.endDate)
      : new Date(startDate.getTime() + 365 * 24 * 60 * 60 * 1000);

    let currentDate = new Date(startDate);
    let count = 0;

    // Create parent event first
    const parentEvent = await this.eventModel.create({
      ...baseEventData,
      recurrence,
    });

    while (count < maxOccurrences && currentDate <= recurrenceEndDate) {
      if (count > 0) {
        // Skip first iteration as parent event covers it
        const instanceStartDate = new Date(currentDate);
        const instanceEndDate = new Date(currentDate.getTime() + duration);

        events.push({
          ...baseEventData,
          startDate: instanceStartDate,
          endDate: instanceEndDate,
          parentEventId: parentEvent._id,
          recurrence: undefined, // Child events don't have recurrence config
        });
      }

      // Calculate next occurrence
      currentDate = this.getNextOccurrence(currentDate, recurrence);
      count++;
    }

    if (events.length > 0) {
      const createdEvents = await this.eventModel.insertMany(events);
      return [parentEvent, ...createdEvents] as EventDocument[];
    }

    return [parentEvent];
  }

  private getNextOccurrence(
    currentDate: Date,
    recurrence: CreateEventDto['recurrence'],
  ): Date {
    if (!recurrence) return currentDate;

    const interval = recurrence.interval || 1;
    const next = new Date(currentDate);

    switch (recurrence.pattern) {
      case RecurrencePattern.Daily:
        next.setDate(next.getDate() + interval);
        break;
      case RecurrencePattern.Weekly:
        next.setDate(next.getDate() + 7 * interval);
        break;
      case RecurrencePattern.BiWeekly:
        next.setDate(next.getDate() + 14);
        break;
      case RecurrencePattern.Monthly:
        next.setMonth(next.getMonth() + interval);
        break;
      case RecurrencePattern.Yearly:
        next.setFullYear(next.getFullYear() + interval);
        break;
    }

    return next;
  }

  async findAll(
    organizationId: string,
    branchId: string,
    filters: EventFilters = {},
    page = 1,
    limit = 50,
  ): Promise<{ events: EventDocument[]; total: number; page: number; totalPages: number }> {
    const filter = this.buildFilter(organizationId, branchId, filters);
    const skip = (page - 1) * limit;

    const [events, total] = await Promise.all([
      this.eventModel
        .find(filter)
        .populate('academicYearId', 'name')
        .populate('organizer', 'firstName lastName email')
        .populate('createdBy', 'firstName lastName')
        .sort({ startDate: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.eventModel.countDocuments(filter).exec(),
    ]);

    return {
      events,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  private buildFilter(
    organizationId: string,
    branchId: string,
    filters: EventFilters,
  ): Record<string, any> {
    const filter: Record<string, any> = {
      organizationId: new Types.ObjectId(organizationId),
      branchId: new Types.ObjectId(branchId),
      isDeleted: { $ne: true },
    };

    if (filters.eventType) {
      filter.eventType = Array.isArray(filters.eventType)
        ? { $in: filters.eventType }
        : filters.eventType;
    }

    if (filters.status) {
      filter.status = Array.isArray(filters.status)
        ? { $in: filters.status }
        : filters.status;
    }

    if (filters.dateFrom || filters.dateTo) {
      filter.startDate = {};
      if (filters.dateFrom) filter.startDate.$gte = new Date(filters.dateFrom);
      if (filters.dateTo) filter.startDate.$lte = new Date(filters.dateTo);
    }

    if (filters.academicYearId) {
      filter.academicYearId = new Types.ObjectId(filters.academicYearId);
    }

    if (filters.term) {
      filter.term = filters.term;
    }

    if (filters.visibility) {
      filter.visibility = filters.visibility;
    }

    if (filters.priority) {
      filter.priority = filters.priority;
    }

    if (filters.targetClasses?.length) {
      filter.targetClasses = { $in: filters.targetClasses.map((id) => new Types.ObjectId(id)) };
    }

    if (filters.targetGrades?.length) {
      filter.targetGrades = { $in: filters.targetGrades.map((id) => new Types.ObjectId(id)) };
    }

    if (filters.search) {
      filter.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
      ];
    }

    return filter;
  }

  async findOne(id: string): Promise<EventDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid event ID');
    }

    const doc = await this.eventModel
      .findById(id)
      .populate('academicYearId', 'name terms')
      .populate('organizer', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName')
      .populate('targetClasses', 'name')
      .populate('targetGrades', 'name')
      .exec();

    if (!doc || doc.isDeleted) {
      throw new NotFoundException('Event not found');
    }

    return doc;
  }

  async update(id: string, dto: UpdateEventDto): Promise<EventDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid event ID');
    }

    const updateData: any = { ...dto };

    // Convert ObjectId fields
    if (dto.academicYearId) {
      updateData.academicYearId = new Types.ObjectId(dto.academicYearId);
    }
    if (dto.organizer) {
      updateData.organizer = new Types.ObjectId(dto.organizer);
    }
    if (dto.targetClasses?.length) {
      updateData.targetClasses = dto.targetClasses.map((id) => new Types.ObjectId(id));
    }
    if (dto.targetGrades?.length) {
      updateData.targetGrades = dto.targetGrades.map((id) => new Types.ObjectId(id));
    }

    const doc = await this.eventModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .populate('academicYearId', 'name')
      .exec();

    if (!doc || doc.isDeleted) {
      throw new NotFoundException('Event not found');
    }

    return doc;
  }

  async updateStatus(id: string, status: EventStatus): Promise<EventDocument> {
    const doc = await this.eventModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .exec();

    if (!doc || doc.isDeleted) {
      throw new NotFoundException('Event not found');
    }

    return doc;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid event ID');
    }

    const result = await this.eventModel
      .findByIdAndUpdate(id, { isDeleted: true }, { new: true })
      .exec();

    if (!result) {
      throw new NotFoundException('Event not found');
    }
  }

  async removeRecurringSeries(parentEventId: string): Promise<{ deletedCount: number }> {
    const result = await this.eventModel.updateMany(
      { $or: [{ _id: new Types.ObjectId(parentEventId) }, { parentEventId: new Types.ObjectId(parentEventId) }] } as any,
      { isDeleted: true },
    );

    return { deletedCount: result.modifiedCount };
  }

  // Calendar view helpers
  async getCalendarEvents(
    organizationId: string,
    branchId: string,
    range: CalendarRange,
  ): Promise<EventDocument[]> {
    const startOfMonth = new Date(range.year, range.month, 1);
    const endOfMonth = new Date(range.year, range.month + 1, 0, 23, 59, 59);

    return this.eventModel
      .find({
        organizationId: new Types.ObjectId(organizationId),
        branchId: new Types.ObjectId(branchId),
        isDeleted: { $ne: true },
        $or: [
          { startDate: { $gte: startOfMonth, $lte: endOfMonth } },
          { endDate: { $gte: startOfMonth, $lte: endOfMonth } },
          { startDate: { $lte: startOfMonth }, endDate: { $gte: endOfMonth } },
        ],
      } as any)
      .select('title eventType startDate endDate isAllDay status color visibility priority')
      .sort({ startDate: 1 })
      .exec();
  }

  async getWeekEvents(
    organizationId: string,
    branchId: string,
    weekStart: Date,
  ): Promise<EventDocument[]> {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    weekEnd.setHours(23, 59, 59, 999);

    return this.eventModel
      .find({
        organizationId: new Types.ObjectId(organizationId),
        branchId: new Types.ObjectId(branchId),
        isDeleted: { $ne: true },
        $or: [
          { startDate: { $gte: weekStart, $lt: weekEnd } },
          { endDate: { $gte: weekStart, $lt: weekEnd } },
          { startDate: { $lte: weekStart }, endDate: { $gte: weekEnd } },
        ],
      } as any)
      .populate('organizer', 'firstName lastName')
      .sort({ startDate: 1 })
      .exec();
  }

  async getUpcomingEvents(
    organizationId: string,
    branchId: string,
    days = 30,
    limit = 10,
  ): Promise<EventDocument[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return this.eventModel
      .find({
        organizationId: new Types.ObjectId(organizationId),
        branchId: new Types.ObjectId(branchId),
        isDeleted: { $ne: true },
        startDate: { $gte: now, $lte: futureDate },
        status: { $in: [EventStatus.Scheduled, EventStatus.Ongoing] },
      } as any)
      .populate('organizer', 'firstName lastName')
      .sort({ startDate: 1 })
      .limit(limit)
      .exec();
  }

  async getTodayEvents(
    organizationId: string,
    branchId: string,
  ): Promise<EventDocument[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.eventModel
      .find({
        organizationId: new Types.ObjectId(organizationId),
        branchId: new Types.ObjectId(branchId),
        isDeleted: { $ne: true },
        $or: [
          { startDate: { $gte: today, $lt: tomorrow } },
          { startDate: { $lte: today }, endDate: { $gte: today } },
        ],
      } as any)
      .populate('location')
      .sort({ startDate: 1, isAllDay: -1 })
      .exec();
  }

  async getEventsByAcademicYear(
    organizationId: string,
    branchId: string,
    academicYearId: string,
  ): Promise<EventDocument[]> {
    return this.eventModel
      .find({
        organizationId: new Types.ObjectId(organizationId),
        branchId: new Types.ObjectId(branchId),
        academicYearId: new Types.ObjectId(academicYearId),
        isDeleted: { $ne: true },
      } as any)
      .sort({ startDate: 1 })
      .exec();
  }

  async getEventsByClass(
    organizationId: string,
    branchId: string,
    classId: string,
  ): Promise<EventDocument[]> {
    return this.eventModel
      .find({
        organizationId: new Types.ObjectId(organizationId),
        branchId: new Types.ObjectId(branchId),
        isDeleted: { $ne: true },
        $or: [
          { targetClasses: new Types.ObjectId(classId) },
          { targetAudiences: 'all' },
          { targetAudiences: 'students' },
        ],
      } as any)
      .sort({ startDate: 1 })
      .exec();
  }

  // Statistics
  async getStats(organizationId: string, branchId: string): Promise<EventStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    const baseFilter = {
      organizationId: new Types.ObjectId(organizationId),
      branchId: new Types.ObjectId(branchId),
      isDeleted: { $ne: true },
    };

    const [
      total,
      byTypeResult,
      byStatusResult,
      upcoming,
      thisMonth,
      thisWeek,
    ] = await Promise.all([
      this.eventModel.countDocuments(baseFilter as any),
      this.eventModel.aggregate([
        { $match: baseFilter },
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
      ]),
      this.eventModel.aggregate([
        { $match: baseFilter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      this.eventModel.countDocuments({
        ...baseFilter,
        startDate: { $gte: now },
        status: { $in: [EventStatus.Scheduled, EventStatus.Ongoing] },
      } as any),
      this.eventModel.countDocuments({
        ...baseFilter,
        startDate: { $gte: startOfMonth, $lte: endOfMonth },
      } as any),
      this.eventModel.countDocuments({
        ...baseFilter,
        startDate: { $gte: startOfWeek, $lt: endOfWeek },
      } as any),
    ]);

    const byType: Record<string, number> = {};
    byTypeResult.forEach((item: { _id: string; count: number }) => {
      byType[item._id] = item.count;
    });

    const byStatus: Record<string, number> = {};
    byStatusResult.forEach((item: { _id: string; count: number }) => {
      byStatus[item._id] = item.count;
    });

    return { total, byType, byStatus, upcoming, thisMonth, thisWeek };
  }

  // RSVP handling
  async addParticipant(eventId: string, userId: string): Promise<EventDocument> {
    const event = await this.findOne(eventId);

    if (!event.requiresRsvp) {
      throw new BadRequestException('This event does not require RSVP');
    }

    if (
      event.maxParticipants &&
      event.participants &&
      event.participants.length >= event.maxParticipants
    ) {
      throw new BadRequestException('Event has reached maximum participants');
    }

    return this.eventModel
      .findByIdAndUpdate(
        eventId,
        { $addToSet: { participants: new Types.ObjectId(userId) } },
        { new: true },
      )
      .exec() as Promise<EventDocument>;
  }

  async removeParticipant(eventId: string, userId: string): Promise<EventDocument> {
    return this.eventModel
      .findByIdAndUpdate(
        eventId,
        { $pull: { participants: new Types.ObjectId(userId) } },
        { new: true },
      )
      .exec() as Promise<EventDocument>;
  }

  async getParticipants(eventId: string): Promise<any[]> {
    const event = await this.eventModel
      .findById(eventId)
      .populate('participants', 'firstName lastName email phone')
      .exec();

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event.participants || [];
  }

  // Conflict detection
  async checkConflicts(
    organizationId: string,
    branchId: string,
    startDate: Date,
    endDate: Date,
    excludeEventId?: string,
  ): Promise<EventDocument[]> {
    const filter: Record<string, any> = {
      organizationId: new Types.ObjectId(organizationId),
      branchId: new Types.ObjectId(branchId),
      isDeleted: { $ne: true },
      status: { $nin: [EventStatus.Cancelled] },
      $or: [
        { startDate: { $lt: endDate }, endDate: { $gt: startDate } },
      ],
    };

    if (excludeEventId) {
      filter._id = { $ne: new Types.ObjectId(excludeEventId) };
    }

    return this.eventModel.find(filter as any).exec();
  }

  // Bulk operations
  async bulkUpdateStatus(
    eventIds: string[],
    status: EventStatus,
  ): Promise<{ modifiedCount: number }> {
    const result = await this.eventModel.updateMany(
      { _id: { $in: eventIds.map((id) => new Types.ObjectId(id)) } },
      { status },
    );

    return { modifiedCount: result.modifiedCount };
  }

  async bulkDelete(eventIds: string[]): Promise<{ deletedCount: number }> {
    const result = await this.eventModel.updateMany(
      { _id: { $in: eventIds.map((id) => new Types.ObjectId(id)) } },
      { isDeleted: true },
    );

    return { deletedCount: result.modifiedCount };
  }
}
