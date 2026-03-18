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
    staffId?: string,
    subjectType?: string,
    incidentType?: string,
    severity?: string,
    resolved?: string,
    dateFrom?: string,
    dateTo?: string,
  ): Promise<DisciplineDocument[]> {
    const filter: any = { organizationId, branchId, isDeleted: false };
    if (classId) filter.classId = classId;
    if (studentId) filter.studentId = studentId;
    if (staffId) filter.staffId = staffId;
    if (subjectType) filter.subjectType = subjectType;
    if (incidentType) filter.incidentType = incidentType;
    if (severity) filter.severity = severity;
    if (resolved !== undefined && resolved !== '') filter.resolved = resolved === 'true';
    if (dateFrom || dateTo) {
      filter.incidentDate = {};
      if (dateFrom) filter.incidentDate.$gte = new Date(dateFrom);
      if (dateTo) filter.incidentDate.$lte = new Date(dateTo);
    }

    return this.disciplineModel
      .find(filter)
      .populate('studentId', 'firstName lastName admissionNumber email')
      .populate('staffId', 'firstName lastName employeeNumber email position')
      .populate('classId', 'name section')
      .populate('reportedBy', 'username email')
      .sort({ incidentDate: -1 })
      .exec();
  }

  async findOne(id: string): Promise<DisciplineDocument> {
    const doc = await this.disciplineModel
      .findById(id)
      .populate('studentId', 'firstName lastName admissionNumber email')
      .populate('staffId', 'firstName lastName employeeNumber email position')
      .populate('classId', 'name section')
      .populate('reportedBy', 'username email')
      .exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Discipline record not found');
    return doc;
  }

  async update(id: string, dto: UpdateDisciplineDto): Promise<DisciplineDocument> {
    // If resolving, add resolution date
    if (dto.resolved === true) {
      (dto as any).resolutionDate = new Date();
    }

    const doc = await this.disciplineModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('studentId', 'firstName lastName admissionNumber email')
      .populate('staffId', 'firstName lastName employeeNumber email position')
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

  async getStaffHistory(organizationId: string, branchId: string, staffId: string): Promise<DisciplineDocument[]> {
    return this.disciplineModel
      .find({ organizationId, branchId, staffId, subjectType: 'staff', isDeleted: false } as any)
      .populate('reportedBy', 'username email')
      .sort({ incidentDate: -1 })
      .exec();
  }

  async getStats(organizationId: string, branchId: string, classId?: string, subjectType?: string): Promise<any> {
    const filter: any = { organizationId, branchId, isDeleted: false };
    if (classId) filter.classId = classId;
    if (subjectType) filter.subjectType = subjectType;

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

    // Get severity breakdown
    const severityResults = await this.disciplineModel.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$severity',
          count: { $sum: 1 },
        },
      },
    ]);

    // Get subject type breakdown
    const typeResults = await this.disciplineModel.aggregate([
      { $match: { organizationId, branchId, isDeleted: false } },
      {
        $group: {
          _id: '$subjectType',
          count: { $sum: 1 },
        },
      },
    ]);

    return {
      total,
      resolved: resolvedCount,
      unresolved: unresolvedCount,
      byType: results.map((r: any) => ({ type: r._id, count: r.count })),
      bySeverity: severityResults.map((r: any) => ({ severity: r._id, count: r.count })),
      bySubjectType: typeResults.map((r: any) => ({ subjectType: r._id || 'student', count: r.count })),
    };
  }
}
