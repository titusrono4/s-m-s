import { Controller, Get, Post, Put, Patch, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ExamsService } from './exams.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/roles.enum';

@Controller('organizations/:organizationId/branches/:branchId/exams')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Post()
  @Roles(Role.Admin, Role.SuperAdmin)
  create(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Body() dto: CreateExamDto,
  ) {
    return this.examsService.create(organizationId, branchId, dto);
  }

  @Get()
  findAll(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Query('academicYear') academicYear?: string,
    @Query('term') term?: string,
    @Query('status') status?: string,
    @Query('classId') classId?: string,
  ) {
    return this.examsService.findAll(organizationId, branchId, academicYear, term, status, classId);
  }

  @Get('by-class/:classId')
  getByClass(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Param('classId') classId: string,
  ) {
    return this.examsService.getByClass(organizationId, branchId, classId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.examsService.findOne(id);
  }

  @Put(':id')
  @Roles(Role.Admin, Role.SuperAdmin)
  update(@Param('id') id: string, @Body() dto: UpdateExamDto) {
    return this.examsService.update(id, dto);
  }

  @Patch(':id/status')
  @Roles(Role.Admin, Role.SuperAdmin)
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.examsService.updateStatus(id, status);
  }

  @Delete(':id')
  @Roles(Role.Admin, Role.SuperAdmin)
  remove(@Param('id') id: string) {
    return this.examsService.remove(id);
  }
}
