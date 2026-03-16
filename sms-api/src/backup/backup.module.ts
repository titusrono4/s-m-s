import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BackupController } from './backup.controller';
import { Student, StudentSchema } from '../students/entities/student.schema';
import { Staff, StaffSchema } from '../staff/entities/staff.schema';
// Import other schemas as needed

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Student', schema: StudentSchema },
      { name: 'Staff', schema: StaffSchema },
      // Add other models here
    ]),
  ],
  controllers: [BackupController],
})
export class BackupModule {}
