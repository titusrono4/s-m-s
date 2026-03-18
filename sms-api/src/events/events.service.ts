import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SchoolEvent, EventDocument } from './entities/event.schema';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  constructor(@InjectModel(SchoolEvent.name) private eventModel: Model<EventDocument>) {}

  async create(organizationId: string, branchId: string, dto: CreateEventDto): Promise<EventDocument> {
    return this.eventModel.create({ ...dto, organizationId, branchId } as any);
  }

  async findAll(
    organizationId: string,
    branchId: string,
    eventType?: string,
    dateFrom?: string,
    dateTo?: string,
  ): Promise<EventDocument[]> {
    const filter: any = { organizationId, branchId, isDeleted: false };
    if (eventType) filter.eventType = eventType;
    if (dateFrom || dateTo) {
      filter.startDate = {};
      if (dateFrom) filter.startDate.$gte = new Date(dateFrom);
      if (dateTo) filter.startDate.$lte = new Date(dateTo);
    }
    return this.eventModel.find(filter).sort({ startDate: -1 }).exec();
  }

  async findOne(id: string): Promise<EventDocument> {
    const doc = await this.eventModel.findById(id).exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Event not found');
    return doc;
  }

  async update(id: string, dto: UpdateEventDto): Promise<EventDocument> {
    const doc = await this.eventModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Event not found');
    return doc;
  }

  async remove(id: string): Promise<void> {
    const result = await this.eventModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).exec();
    if (!result) throw new NotFoundException('Event not found');
  }
}
