import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { OrganizationModule } from './components/organization/organization.module';
import { OrganizationBranchModule } from './components/organization-branch/organization-branch.module';
import { ClassesModule } from './classes/classes.module';
import { SubjectsModule } from './subjects/subjects.module';
import { StudentsModule } from './students/students.module';
import { GradingModule } from './grading/grading.module';
import { PerformanceModule } from './performance/performance.module';
import { StaffModule } from './staff/staff.module';
import { TimetableModule } from './timetable/timetable.module';
import { PaymentsModule } from './payments/payments.module';
import { ApprovalsModule } from './approvals/approvals.module';
import { AttendanceModule } from './attendance/attendance.module';
import { ExamsModule } from './exams/exams.module';
import { EventsModule } from './events/events.module';
import { DisciplineModule } from './discipline/discipline.module';
import { LeaveModule } from './leave/leave.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
    }),
    AuthModule,
    OrganizationModule,
    OrganizationBranchModule,
    ClassesModule,
    SubjectsModule,
    StudentsModule,
    GradingModule,
    PerformanceModule,
    StaffModule,
    TimetableModule,
    PaymentsModule,
    ApprovalsModule,
    AttendanceModule,
    ExamsModule,
    EventsModule,
    DisciplineModule,
    LeaveModule,
    // System modules
    require('./audit-log/audit-log.module').AuditLogModule,
    require('./system-settings/system-settings.module').SystemSettingsModule,
    require('./maintenance/maintenance.module').MaintenanceModule,
    require('./notifications/notifications.module').NotificationsModule,
    require('./backup/backup.module').BackupModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
