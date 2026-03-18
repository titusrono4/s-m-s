import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Discipline, DisciplineDocument } from './entities/discipline.schema';
import { CreateDisciplineDto } from './dto/create-discipline.dto';
import { UpdateDisciplineDto } from './dto/update-discipline.dto';

@Injectable()
export class DisciplineService {
  constructor(@InjectModel(Discipline.name) private disciplineModel: Model<DisciplineDocument>) {}

  async create(organizationId: string, branchId: string, dto: CreateDisciplineDto): Promise<DisciplineDocument> {
    return this.disciplineModel.create({ ...dto, organizationId, branchId } as any);
  }

  async findAll(
    organizationId: string,
    branchId: string,
    classId?: string,
    studentId?: string,
    incidentType?: string,
    severity?: string,
    resolved?: string,
  ): Promise<DisciplineDocument[]> {
    const filter: any = { organizationId, branchId, isDeleted: false };
    if (classId) filter.classId = classId;
    if (studentId) filter.studentId = studentId;
    if (incidentType) filter.incidentType = incidentType;
    if (severity) filter.severity = severity;
    if (resolved !== undefined && resolved !== '') filter.resolved = resolved === 'true';
    return this.disciplineModel
      .find(filter)
      .populate('studentId', 'firstName lastName admissionNumber')
      .populate('classId', 'name section')
      .populate('reportedBy', 'username email')
      .sort({ incidentDate: -1 })
      .exec();
  }

  async findOne(id: string): Promise<DisciplineDocument> {
    const doc = await this.disciplineModel
      .findById(id)
      .populate('studentId', 'firstName lastName admissionNumber')
      .populate('classId', 'name section')
      .populate('reportedBy', 'username email')
      .exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Discipline record not found');
    return doc;
  }

  async update(id: string, dto: UpdateDisciplineDto): Promise<DisciplineDocument> {
    const doc = await this.disciplineModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('studentId', 'firstName lastName admissionNumber')
      .populate('classId', 'name section')
      .exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Discipline record not found');
    return doc;
  }

  async remove(id: string): Promise<void> {
    const result = await this.disciplineModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).exec();
    if (!result) throw new NotFoundException('Discipline record not found');
  }

  async getStudentHistory(organizationId: string, branchId: string, studentId: string): Promise<DisciplineDocument[]> {
    return this.disciplineModel
      .find({ organizationId, branchId, studentId, isDeleted: false } as any)
      .populate('classId', 'name section')
      .populate('reportedBy', 'username email')
      .sort({ incidentDate: -1 })
      .exec();
  }

  async getStats(organizationId: string, branchId: string, classId?: string): Promise<any> {
    const filter: any = { organizationId, branchId, isDeleted: false };
    if (classId) filter.classId = classId;

    const results = await this.disciplineModel.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$incidentType',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    const total = results.reduce((sum: number, r: any) => sum + r.count, 0);
    const resolvedCount = await this.disciplineModel.countDocuments({ ...filter, resolved: true });
    const unresolvedCount = await this.disciplineModel.countDocuments({ ...filter, resolved: false });

    return {
      total,
      resolved: resolvedCount,
      unresolved: unresolvedCount,
      byType: results.map((r: any) => ({ type: r._id, count: r.count })),
    };
  }
}
