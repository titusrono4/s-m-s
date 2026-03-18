import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Exam, ExamDocument } from './entities/exam.schema';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';

@Injectable()
export class ExamsService {
  constructor(@InjectModel(Exam.name) private examModel: Model<ExamDocument>) {}

  async create(organizationId: string, branchId: string, dto: CreateExamDto): Promise<ExamDocument> {
    const existing = await this.examModel.findOne({
      organizationId,
      branchId,
      name: dto.name,
      academicYear: dto.academicYear,
      term: dto.term,
      isDeleted: false,
    } as any);
    if (existing) {
      throw new ConflictException('An exam with this name already exists for the selected year and term');
    }
    return this.examModel.create({ ...dto, organizationId, branchId } as any);
  }

  async findAll(
    organizationId: string,
    branchId: string,
    academicYear?: string,
    term?: string,
    status?: string,
    classId?: string,
  ): Promise<ExamDocument[]> {
    const filter: any = { organizationId, branchId, isDeleted: false };
    if (academicYear) filter.academicYear = academicYear;
    if (term) filter.term = term;
    if (status) filter.status = status;
    if (classId) filter['schedule.classId'] = classId;
    return this.examModel
      .find(filter)
      .populate('schedule.subjectId', 'name code')
      .populate('schedule.classId', 'name section')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<ExamDocument> {
    const doc = await this.examModel
      .findById(id)
      .populate('schedule.subjectId', 'name code')
      .populate('schedule.classId', 'name section')
      .exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Exam not found');
    return doc;
  }

  async update(id: string, dto: UpdateExamDto): Promise<ExamDocument> {
    const doc = await this.examModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('schedule.subjectId', 'name code')
      .populate('schedule.classId', 'name section')
      .exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Exam not found');
    return doc;
  }

  async remove(id: string): Promise<void> {
    const result = await this.examModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).exec();
    if (!result) throw new NotFoundException('Exam not found');
  }

  async updateStatus(id: string, status: string): Promise<ExamDocument> {
    const doc = await this.examModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .populate('schedule.subjectId', 'name code')
      .populate('schedule.classId', 'name section')
      .exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Exam not found');
    return doc;
  }

  async getByClass(organizationId: string, branchId: string, classId: string): Promise<ExamDocument[]> {
    return this.examModel
      .find({
        organizationId,
        branchId,
        isDeleted: false,
        'schedule.classId': classId,
      } as any)
      .populate('schedule.subjectId', 'name code')
      .populate('schedule.classId', 'name section')
      .sort({ createdAt: -1 })
      .exec();
  }
}
