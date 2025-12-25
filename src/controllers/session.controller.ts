import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/userResolver';
import { ApiResponse } from '../types';
import sessionService from '../services/session.service';
import logger from '../utils/logger';

export const createSession = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { mode = 'learning' } = req.body;
    const userId = req.userId;

    const session = await sessionService.createSession(userId, mode);

    const response: ApiResponse = {
      success: true,
      data: {
        sessionId: session.sessionId,
        mode: session.mode,
        message: 'Session created. What would you like to learn about today?',
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Session creation failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'SESSION_CREATE_ERROR',
      message: 'Failed to create session',
    };
    res.status(500).json(response);
  }
};

export const getSession = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = req.userId;

    const session = await sessionService.getSession(sessionId);

    if (!session || session.userId !== userId) {
      const response: ApiResponse = {
        success: false,
        errorCode: 'SESSION_NOT_FOUND',
        message: 'Session not found',
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: session,
    };

    res.json(response);
  } catch (error) {
    logger.error('Get session failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'SESSION_ERROR',
      message: 'Failed to retrieve session',
    };
    res.status(500).json(response);
  }
};

export const getSessionMessages = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = req.userId;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = parseInt(req.query.skip as string) || 0;

    const session = await sessionService.getSession(sessionId);

    if (!session || session.userId !== userId) {
      const response: ApiResponse = {
        success: false,
        errorCode: 'SESSION_NOT_FOUND',
        message: 'Session not found',
      };
      return res.status(404).json(response);
    }

    const messages = await sessionService.getSessionMessages(sessionId, limit, skip);

    const response: ApiResponse = {
      success: true,
      data: {
        messages,
        total: session.conversation.messageCount,
        limit,
        skip,
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Get session messages failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'MESSAGES_ERROR',
      message: 'Failed to retrieve messages',
    };
    res.status(500).json(response);
  }
};

export const pauseSession = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = req.userId;

    const session = await sessionService.getSession(sessionId);

    if (!session || session.userId !== userId) {
      const response: ApiResponse = {
        success: false,
        errorCode: 'SESSION_NOT_FOUND',
        message: 'Session not found',
      };
      return res.status(404).json(response);
    }

    await sessionService.pauseSession(sessionId);

    const response: ApiResponse = {
      success: true,
      data: { message: 'Session paused' },
    };

    res.json(response);
  } catch (error) {
    logger.error('Pause session failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'SESSION_ERROR',
      message: 'Failed to pause session',
    };
    res.status(500).json(response);
  }
};

export const resumeSession = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = req.userId;

    const session = await sessionService.getSession(sessionId);

    if (!session || session.userId !== userId) {
      const response: ApiResponse = {
        success: false,
        errorCode: 'SESSION_NOT_FOUND',
        message: 'Session not found',
      };
      return res.status(404).json(response);
    }

    await sessionService.resumeSession(sessionId);

    // Generate context reminder
    const contextReminder = session.currentSubject
      ? `Welcome back! We were discussing ${session.currentSubject}. Feel free to continue or ask about something new.`
      : 'Welcome back! What would you like to explore?';

    const response: ApiResponse = {
      success: true,
      data: {
        message: 'Session resumed',
        contextReminder,
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Resume session failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'SESSION_ERROR',
      message: 'Failed to resume session',
    };
    res.status(500).json(response);
  }
};

export const endSession = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = req.userId;

    const session = await sessionService.getSession(sessionId);

    if (!session || session.userId !== userId) {
      const response: ApiResponse = {
        success: false,
        errorCode: 'SESSION_NOT_FOUND',
        message: 'Session not found',
      };
      return res.status(404).json(response);
    }

    const endedSession = await sessionService.endSession(sessionId);

    const response: ApiResponse = {
      success: true,
      data: {
        message: 'Session ended',
        summary: {
          duration: endedSession?.durationMinutes,
          messages: endedSession?.conversation.messageCount,
          subjects: endedSession?.conversation.subjectsDiscussed,
        },
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('End session failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'SESSION_ERROR',
      message: 'Failed to end session',
    };
    res.status(500).json(response);
  }
};

export const getUserSessions = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = parseInt(req.query.skip as string) || 0;

    const sessions = await sessionService.getUserSessions(userId, limit, skip);

    const response: ApiResponse = {
      success: true,
      data: {
        sessions,
        limit,
        skip,
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Get user sessions failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'SESSIONS_ERROR',
      message: 'Failed to retrieve sessions',
    };
    res.status(500).json(response);
  }
};
