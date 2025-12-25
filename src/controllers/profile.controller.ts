import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/userResolver';
import { ApiResponse } from '../types';
import subjectService from '../services/subject.service';
import logger from '../utils/logger';

export const getProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user;

    const response: ApiResponse = {
      success: true,
      data: {
        userId: user.userId,
        displayName: user.displayName,
        preferences: user.preferences,
        statistics: user.statistics,
        createdAt: user.createdAt,
        lastActiveAt: user.lastActiveAt,
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Get profile failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'PROFILE_ERROR',
      message: 'Failed to retrieve profile',
    };
    res.status(500).json(response);
  }
};

export const updatePreferences = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user;
    const { explanationDepth, analogyTypes, learningStyle } = req.body;

    if (explanationDepth) user.preferences.explanationDepth = explanationDepth;
    if (analogyTypes) user.preferences.analogyTypes = analogyTypes;
    if (learningStyle) user.preferences.learningStyle = learningStyle;

    await user.save();

    const response: ApiResponse = {
      success: true,
      data: {
        message: 'Preferences updated',
        preferences: user.preferences,
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Update preferences failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'PREFERENCES_ERROR',
      message: 'Failed to update preferences',
    };
    res.status(500).json(response);
  }
};

export const getUserSubjects = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;

    const subjects = await subjectService.getUserSubjects(userId);

    const response: ApiResponse = {
      success: true,
      data: {
        subjects: subjects.map(s => ({
          id: s.subjectId,
          name: s.displayName,
          domain: s.parentDomain,
          level: s.assessment.currentLevel,
          category: s.assessment.category,
          totalMessages: s.temporal.totalMessages,
          lastInteraction: s.temporal.lastInteractionAt,
        })),
        total: subjects.length,
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Get user subjects failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'SUBJECTS_ERROR',
      message: 'Failed to retrieve subjects',
    };
    res.status(500).json(response);
  }
};

export const getSubjectDetails = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { subjectId } = req.params;

    const subject = await subjectService.getSubjectProgress(userId, subjectId);

    if (!subject) {
      const response: ApiResponse = {
        success: false,
        errorCode: 'SUBJECT_NOT_FOUND',
        message: 'Subject not found',
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: subject,
    };

    res.json(response);
  } catch (error) {
    logger.error('Get subject details failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'SUBJECT_ERROR',
      message: 'Failed to retrieve subject details',
    };
    res.status(500).json(response);
  }
};
