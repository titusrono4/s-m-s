import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BackupController } from './backup.controller';
import { StudentSchema } from '../students/entities/student.schema';
import { StaffSchema } from '../staff/entities/staff.schema';
import { ClassSchema } from '../classes/entities/class.schema';
import { SubjectSchema } from '../subjects/entities/subject.schema';
import { AttendanceSchema } from '../attendance/entities/attendance.schema';
import { PerformanceSchema } from '../performance/entities/performance.schema';
import { GradingScaleSchema } from '../grading/entities/grading-scale.schema';
import { ExamSchema } from '../exams/entities/exam.schema';
import { TimetableSchema } from '../timetable/entities/timetable.schema';
import { PaymentSchema } from '../payments/entities/payment.schema';
import { FeeStructureSchema } from '../payments/entities/fee-structure.schema';
import { ApprovalSchema } from '../approvals/entities/approval.schema';
import { DisciplineSchema } from '../discipline/entities/discipline.schema';
import { LeaveSchema } from '../leave/entities/leave.schema';
import { SchoolEventSchema } from '../events/entities/event.schema';
import { AcademicYearSchema } from '../events/entities/academic-year.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Student', schema: StudentSchema },
      { name: 'Staff', schema: StaffSchema },
      { name: 'Class', schema: ClassSchema },
      { name: 'Subject', schema: SubjectSchema },
      { name: 'Attendance', schema: AttendanceSchema },
      { name: 'Performance', schema: PerformanceSchema },
      { name: 'GradingScale', schema: GradingScaleSchema },
      { name: 'Exam', schema: ExamSchema },
      { name: 'Timetable', schema: TimetableSchema },
      { name: 'Payment', schema: PaymentSchema },
      { name: 'FeeStructure', schema: FeeStructureSchema },
      { name: 'Approval', schema: ApprovalSchema },
      { name: 'Discipline', schema: DisciplineSchema },
      { name: 'Leave', schema: LeaveSchema },
      { name: 'SchoolEvent', schema: SchoolEventSchema },
      { name: 'AcademicYear', schema: AcademicYearSchema },
    ]),
  ],
  controllers: [BackupController],
})
export class BackupModule {}
