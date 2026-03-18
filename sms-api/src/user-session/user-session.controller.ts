import { Controller, Get, Param } from '@nestjs/common';
import { UserSessionService } from './user-session.service';
import { Types } from 'mongoose';

@Controller('user-sessions')
export class UserSessionController {
  constructor(private readonly sessionService: UserSessionService) {}

  @Get(':userId/durations')
  async getSessionDurations(@Param('userId') userId: string) {
    return this.sessionService.getSessionDurationsPerDay(new Types.ObjectId(userId));
  }
}
