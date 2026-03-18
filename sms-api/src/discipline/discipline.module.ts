import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Discipline, DisciplineSchema } from './entities/discipline.schema';
import { DisciplineService } from './discipline.service';
import { DisciplineController } from './discipline.controller';

@Module({
  imports: [MongooseModule.forFeature([{ name: Discipline.name, schema: DisciplineSchema }])],
  controllers: [DisciplineController],
  providers: [DisciplineService],
  exports: [DisciplineService, MongooseModule],
})
export class DisciplineModule {}
