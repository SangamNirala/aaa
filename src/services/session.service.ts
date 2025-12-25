import Session from '../models/Session';
import Message from '../models/Message';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger';
import { DialogueMode } from '../types';

class SessionService {
  async createSession(userId: string, mode: DialogueMode = 'learning') {
    const session = await Session.create({
      sessionId: uuidv4(),
      userId,
      startedAt: new Date(),
      status: 'active',
      mode,
      conversation: {
        messageCount: 0,
        lastMessageAt: new Date(),
        subjectsDiscussed: [],
      },
      context: {
        keyPoints: [],
      },
      assessmentSnapshots: new Map(),
    });

    logger.info('Session created', { sessionId: session.sessionId, userId });
    return session;
  }

  async getSession(sessionId: string) {
    return Session.findOne({ sessionId });
  }

  async getUserSessions(userId: string, limit = 20, skip = 0) {
    return Session.find({ userId })
      .sort({ startedAt: -1 })
      .limit(limit)
      .skip(skip);
  }

  async updateSession(sessionId: string, updates: any) {
    return Session.findOneAndUpdate(
      { sessionId },
      { $set: updates },
      { new: true }
    );
  }

  async addSubjectToSession(sessionId: string, subjectId: string) {
    const session = await Session.findOne({ sessionId });
    
    if (session && !session.conversation.subjectsDiscussed.includes(subjectId)) {
      session.conversation.subjectsDiscussed.push(subjectId);
      session.currentSubject = subjectId;
      await session.save();
    }
  }

  async pauseSession(sessionId: string) {
    const session = await Session.findOne({ sessionId });
    
    if (session) {
      session.status = 'paused';
      const duration = Math.floor((Date.now() - session.startedAt.getTime()) / 60000);
      session.durationMinutes = duration;
      await session.save();
      
      logger.info('Session paused', { sessionId });
    }

    return session;
  }

  async resumeSession(sessionId: string) {
    const session = await Session.findOne({ sessionId });
    
    if (session && session.status === 'paused') {
      session.status = 'active';
      await session.save();
      
      logger.info('Session resumed', { sessionId });
    }

    return session;
  }

  async endSession(sessionId: string) {
    const session = await Session.findOne({ sessionId });
    
    if (session) {
      session.status = 'completed';
      session.endedAt = new Date();
      const duration = Math.floor((session.endedAt.getTime() - session.startedAt.getTime()) / 60000);
      session.durationMinutes = duration;
      await session.save();
      
      logger.info('Session ended', { sessionId, duration });
    }

    return session;
  }

  async getSessionMessages(sessionId: string, limit = 50, skip = 0) {
    return Message.find({ sessionId })
      .sort({ timestamp: 1 })
      .limit(limit)
      .skip(skip);
  }

  async getConversationHistory(sessionId: string, limit = 10) {
    const messages = await Message.find({ sessionId })
      .sort({ timestamp: -1 })
      .limit(limit);

    return messages.reverse().map(m => ({
      role: m.role,
      content: m.content,
    }));
  }
}

export default new SessionService();
