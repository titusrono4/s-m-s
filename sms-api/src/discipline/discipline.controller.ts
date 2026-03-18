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
    @Query('incidentType') incidentType?: string,
    @Query('severity') severity?: string,
    @Query('resolved') resolved?: string,
  ) {
    return this.disciplineService.findAll(organizationId, branchId, classId, studentId, incidentType, severity, resolved);
  }

  @Get('stats')
  getStats(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Query('classId') classId?: string,
  ) {
    return this.disciplineService.getStats(organizationId, branchId, classId);
  }

  @Get('student/:studentId')
  getStudentHistory(
    @Param('organizationId') organizationId: string,
    @Param('branchId') branchId: string,
    @Param('studentId') studentId: string,
  ) {
    return this.disciplineService.getStudentHistory(organizationId, branchId, studentId);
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
