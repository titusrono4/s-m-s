import { Controller, Get, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/roles.enum';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Controller('backup')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.Admin, Role.SuperAdmin)
export class BackupController {
  constructor(
    @InjectModel('Student') private studentModel: Model<any>,
    @InjectModel('Staff') private staffModel: Model<any>,
    // Add other models as needed
  ) {}

  @Get()
  async downloadBackup(@Res() res: Response) {
    // Collect data from all collections
    const students = await this.studentModel.find().lean();
    const staff = await this.staffModel.find().lean();
    // Add more collections as needed
    const backup = { students, staff };
    res.setHeader('Content-Disposition', 'attachment; filename=sms-backup.json');
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify(backup, null, 2));
  }
}
