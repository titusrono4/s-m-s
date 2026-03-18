import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Attendance, AttendanceDocument } from './entities/attendance.schema';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(@InjectModel(Attendance.name) private attendanceModel: Model<AttendanceDocument>) {}

  async takeAttendance(organizationId: string, branchId: string, dto: CreateAttendanceDto): Promise<AttendanceDocument> {
    const dateOnly = new Date(dto.date);
    dateOnly.setHours(0, 0, 0, 0);

    const existing = await this.attendanceModel.findOne({
      organizationId,
      branchId,
      classId: dto.classId,
      date: dateOnly,
      isDeleted: false,
    } as any);

    if (existing) {
      existing.records = dto.records as any;
      if (dto.takenBy) existing.takenBy = dto.takenBy as any;
      return existing.save();
    }

    return this.attendanceModel.create({
      ...dto,
      date: dateOnly,
      organizationId,
      branchId,
    } as any);
  }

  async findAll(
    organizationId: string,
    branchId: string,
    classId?: string,
    date?: string,
    dateFrom?: string,
    dateTo?: string,
  ): Promise<AttendanceDocument[]> {
    const filter: any = { organizationId, branchId, isDeleted: false };
    if (classId) filter.classId = classId;
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      filter.date = d;
    } else if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    }
    return this.attendanceModel
      .find(filter)
      .populate('classId', 'name section')
      .populate('takenBy', 'username email')
      .sort({ date: -1 })
      .exec();
  }

  async findOne(id: string): Promise<AttendanceDocument> {
    const doc = await this.attendanceModel
      .findById(id)
      .populate('classId', 'name section')
      .populate('records.studentId', 'firstName lastName admissionNumber')
      .populate('takenBy', 'username email')
      .exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Attendance record not found');
    return doc;
  }

  async getStudentAttendance(
    organizationId: string,
    branchId: string,
    studentId: string,
    dateFrom?: string,
    dateTo?: string,
  ): Promise<any[]> {
    const filter: any = {
      organizationId,
      branchId,
      isDeleted: false,
      'records.studentId': studentId,
    };
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    }

    const docs = await this.attendanceModel
      .find(filter)
      .populate('classId', 'name section')
      .sort({ date: -1 })
      .exec();

    return docs.map((doc) => {
      const record = doc.records.find((r: any) => r.studentId.toString() === studentId);
      return {
        _id: doc._id,
        date: doc.date,
        className: (doc as any).classId?.name || '',
        classSection: (doc as any).classId?.section || '',
        status: record?.status || 'absent',
        remarks: record?.remarks || '',
      };
    });
  }

  async getClassSummary(
    organizationId: string,
    branchId: string,
    classId: string,
    dateFrom?: string,
    dateTo?: string,
  ): Promise<any> {
    const filter: any = { organizationId, branchId, classId, isDeleted: false };
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    }

    const docs = await this.attendanceModel
      .find(filter)
      .populate('records.studentId', 'firstName lastName admissionNumber')
      .exec();

    const totalDays = docs.length;
    const studentMap: Record<string, any> = {};

    for (const doc of docs) {
      for (const record of doc.records) {
        const sid = record.studentId.toString();
        if (!studentMap[sid]) {
          studentMap[sid] = {
            studentId: record.studentId,
            present: 0,
            absent: 0,
            late: 0,
            excused: 0,
          };
        }
        studentMap[sid][record.status]++;
      }
    }

    const students = Object.values(studentMap).map((s: any) => ({
      ...s,
      totalDays,
      percentage: totalDays > 0 ? Math.round(((s.present + s.late) / totalDays) * 100) : 0,
    }));

    return { totalDays, students };
  }

  async update(id: string, dto: UpdateAttendanceDto): Promise<AttendanceDocument> {
    const doc = await this.attendanceModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('classId', 'name section')
      .exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Attendance record not found');
    return doc;
  }

  async remove(id: string): Promise<void> {
    const result = await this.attendanceModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).exec();
    if (!result) throw new NotFoundException('Attendance record not found');
  }
}
