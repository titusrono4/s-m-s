import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserSession, UserSessionSchema } from './user-session.schema';
import { UserSessionService } from './user-session.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: UserSession.name, schema: UserSessionSchema }])],
  providers: [UserSessionService],
  exports: [UserSessionService],
})
export class UserSessionModule {}
