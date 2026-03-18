import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { DisciplineService } from './discipline.service';
import { CreateDisciplineDto } from './dto/create-discipline.dto';
import { UpdateDisciplineDto } from './dto/update-discipline.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/roles.enum';

@Controller('organizations/:organizationId/branches/:branchId/discipline')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DisciplineController {
  constructor(private readonly disciplineService: DisciplineService) {}

  @Post()
  @Roles(Role.Teacher, Role.Admin, Role.SuperAdmin)
  create(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Body() dto: CreateDisciplineDto,
  ) {
    return this.disciplineService.create(organizationId, branchId, dto);
  }

  @Get()
  findAll(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Query('classId') classId?: string,
    @Query('studentId') studentId?: string,
    @Query('staffId') staffId?: string,
    @Query('subjectType') subjectType?: string,
    @Query('incidentType') incidentType?: string,
    @Query('severity') severity?: string,
    @Query('resolved') resolved?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return this.disciplineService.findAll(
      organizationId,
      branchId,
      classId,
      studentId,
      staffId,
      subjectType,
      incidentType,
      severity,
      resolved,
      dateFrom,
      dateTo,
    );
  }

  @Get('stats')
  getStats(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Query('classId') classId?: string,
    @Query('subjectType') subjectType?: string,
  ) {
    return this.disciplineService.getStats(organizationId, branchId, classId, subjectType);
  }

  @Get('student/:studentId')
  getStudentHistory(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Param('studentId') studentId: string,
  ) {
    return this.disciplineService.getStudentHistory(organizationId, branchId, studentId);
  }

  @Get('staff/:staffId')
  getStaffHistory(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Param('staffId') staffId: string,
  ) {
    return this.disciplineService.getStaffHistory(organizationId, branchId, staffId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.disciplineService.findOne(id);
  }

  @Put(':id')
  @Roles(Role.Teacher, Role.Admin, Role.SuperAdmin)
  update(@Param('id') id: string, @Body() dto: UpdateDisciplineDto) {
    return this.disciplineService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.Admin, Role.SuperAdmin)
  remove(@Param('id') id: string) {
    return this.disciplineService.remove(id);
  }
}
