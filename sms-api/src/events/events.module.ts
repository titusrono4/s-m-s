import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SchoolEvent, SchoolEventSchema } from './entities/event.schema';
import { AcademicYear, AcademicYearSchema } from './entities/academic-year.schema';
import { EventsService } from './events.service';
import { AcademicYearService } from './academic-year.service';
import { EventsController } from './events.controller';
import { AcademicYearsController } from './academic-years.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SchoolEvent.name, schema: SchoolEventSchema },
      { name: AcademicYear.name, schema: AcademicYearSchema },
    ]),
  ],
  controllers: [EventsController, AcademicYearsController],
  providers: [EventsService, AcademicYearService],
  exports: [EventsService, AcademicYearService, MongooseModule],
})
export class EventsModule {}
