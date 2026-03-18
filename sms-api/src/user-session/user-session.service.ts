import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserSession } from './user-session.schema';

@Injectable()
export class UserSessionService {
  constructor(
    @InjectModel(UserSession.name) private sessionModel: Model<UserSession>,
  ) {}

  async startSession(userId: Types.ObjectId, ipAddress?: string) {
    return this.sessionModel.create({ userId, loginAt: new Date(), ipAddress });
  }

  async endSession(sessionId: Types.ObjectId) {
    return this.sessionModel.findByIdAndUpdate(sessionId, { logoutAt: new Date() }, { new: true });
  }

  async getUserSessions(userId: Types.ObjectId) {
    return this.sessionModel.find({ userId }).sort({ loginAt: -1 });
  }

  async getSessionDurationsPerDay(userId: Types.ObjectId) {
    // Aggregate session durations per day
    return this.sessionModel.aggregate([
      { $match: { userId } },
      { $project: {
          day: { $dateToString: { format: '%Y-%m-%d', date: '$loginAt' } },
          duration: { $cond: [
            { $and: ['$logoutAt', '$loginAt'] },
            { $divide: [{ $subtract: ['$logoutAt', '$loginAt'] }, 1000] }, // seconds
            0
          ] }
        }
      },
      { $group: {
          _id: '$day',
          totalSeconds: { $sum: '$duration' },
          sessions: { $sum: 1 }
        }
      },
      { $sort: { _id: -1 } }
    ]);
  }
}
