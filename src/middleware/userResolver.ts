import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import { ApiResponse } from '../types';
import logger from '../utils/logger';

export interface AuthenticatedRequest extends Request {
  userId: string;
  user?: any;
}

export const resolveUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.headers['x-user-id'] as string;

  if (!userId) {
    const response: ApiResponse = {
      success: false,
      errorCode: 'MISSING_USER_ID',
      message: 'x-user-id header is required',
    };
    return res.status(400).json(response);
  }

  try {
    // Find or create user
    let user = await User.findOne({ userId });

    if (!user) {
      user = await User.create({
        userId,
        createdAt: new Date(),
        lastActiveAt: new Date(),
        preferences: {
          explanationDepth: 'moderate',
          analogyTypes: ['real-world'],
          learningStyle: 'mixed',
        },
        statistics: {
          totalConversations: 0,
          totalLearningTimeMinutes: 0,
          subjectsExploredCount: 0,
          currentStreak: 0,
          longestStreak: 0,
        },
      });
      logger.info('New user created', { userId });
    } else {
      // Update last active
      user.lastActiveAt = new Date();
      await user.save();
    }

    (req as AuthenticatedRequest).userId = userId;
    (req as AuthenticatedRequest).user = user;
    next();
  } catch (error) {
    logger.error('User resolution failed', { error, userId });
    const response: ApiResponse = {
      success: false,
      errorCode: 'USER_RESOLUTION_ERROR',
      message: 'Failed to resolve user',
    };
    return res.status(500).json(response);
  }
};
