import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/roles.enum';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Controller('organizations/:organizationId/branches/:branchId/backup')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.Admin, Role.SuperAdmin)
export class BackupController {
  constructor(
    @InjectModel('Student') private studentModel: Model<any>,
    @InjectModel('Staff') private staffModel: Model<any>,
    @InjectModel('Class') private classModel: Model<any>,
    @InjectModel('Subject') private subjectModel: Model<any>,
    @InjectModel('Attendance') private attendanceModel: Model<any>,
    @InjectModel('Performance') private performanceModel: Model<any>,
    @InjectModel('GradingScale') private gradingScaleModel: Model<any>,
    @InjectModel('Exam') private examModel: Model<any>,
    @InjectModel('Timetable') private timetableModel: Model<any>,
    @InjectModel('Payment') private paymentModel: Model<any>,
    @InjectModel('FeeStructure') private feeStructureModel: Model<any>,
    @InjectModel('Approval') private approvalModel: Model<any>,
    @InjectModel('Discipline') private disciplineModel: Model<any>,
    @InjectModel('Leave') private leaveModel: Model<any>,
    @InjectModel('SchoolEvent') private eventModel: Model<any>,
    @InjectModel('AcademicYear') private academicYearModel: Model<any>,
  ) {}

  @Get()
  async downloadBackup(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Res() res: Response,
  ) {
    const filter = { organizationId, branchId, isDeleted: { $ne: true } };

    const [
      students,
      staff,
      classes,
      subjects,
      attendance,
      performance,
      gradingScales,
      exams,
      timetables,
      payments,
      feeStructures,
      approvals,
      discipline,
      leaves,
      events,
      academicYears,
    ] = await Promise.all([
      this.studentModel.find(filter).lean(),
      this.staffModel.find(filter).lean(),
      this.classModel.find(filter).lean(),
      this.subjectModel.find(filter).lean(),
      this.attendanceModel.find(filter).lean(),
      this.performanceModel.find(filter).lean(),
      this.gradingScaleModel.find(filter).lean(),
      this.examModel.find(filter).lean(),
      this.timetableModel.find(filter).lean(),
      this.paymentModel.find(filter).lean(),
      this.feeStructureModel.find(filter).lean(),
      this.approvalModel.find(filter).lean(),
      this.disciplineModel.find(filter).lean(),
      this.leaveModel.find(filter).lean(),
      this.eventModel.find(filter).lean(),
      this.academicYearModel.find(filter).lean(),
    ]);

    const backup = {
      metadata: {
        generatedAt: new Date().toISOString(),
        organizationId,
        branchId,
      },
      students,
      staff,
      classes,
      subjects,
      attendance,
      performance,
      gradingScales,
      exams,
      timetables,
      payments,
      feeStructures,
      approvals,
      discipline,
      leaves,
      events,
      academicYears,
    };

    const filename = `sms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify(backup, null, 2));
  }
}
