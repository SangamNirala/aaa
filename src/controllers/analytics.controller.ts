import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/userResolver';
import { ApiResponse } from '../types';
import subjectService from '../services/subject.service';
import AssessmentHistory from '../models/AssessmentHistory';
import logger from '../utils/logger';

export const getOverview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId;
    const user = req.user;

    const subjects = await subjectService.getUserSubjects(userId);

    const response: ApiResponse = {
      success: true,
      data: {
        statistics: user.statistics,
        subjectsSummary: {
          total: subjects.length,
          byDomain: subjects.reduce((acc: any, s) => {
            const domain = s.parentDomain || 'other';
            acc[domain] = (acc[domain] || 0) + 1;
            return acc;
          }, {}),
          byLevel: subjects.reduce((acc: any, s) => {
            acc[s.assessment.category] = (acc[s.assessment.category] || 0) + 1;
            return acc;
          }, {}),
        },
        recentSubjects: subjects.slice(0, 5).map(s => ({
          id: s.subjectId,
          name: s.displayName,
          level: s.assessment.currentLevel,
          category: s.assessment.category,
        })),
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Get analytics overview failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'ANALYTICS_ERROR',
      message: 'Failed to retrieve analytics',
    };
    res.status(500).json(response);
  }
};

export const getSubjectAnalytics = async (req: AuthenticatedRequest, res: Response) => {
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

    // Get assessment history
    const assessments = await AssessmentHistory.find({ userId, subjectId })
      .sort({ timestamp: 1 })
      .limit(50);

    const response: ApiResponse = {
      success: true,
      data: {
        subject: {
          id: subject.subjectId,
          name: subject.displayName,
          domain: subject.parentDomain,
        },
        currentLevel: subject.assessment.currentLevel,
        category: subject.assessment.category,
        totalMessages: subject.temporal.totalMessages,
        firstInteraction: subject.temporal.firstInteractionAt,
        lastInteraction: subject.temporal.lastInteractionAt,
        levelHistory: assessments.map(a => ({
          timestamp: a.timestamp,
          level: a.results.knowledgeLevel,
          category: a.results.category,
        })),
        concepts: subject.concepts,
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Get subject analytics failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'ANALYTICS_ERROR',
      message: 'Failed to retrieve subject analytics',
    };
    res.status(500).json(response);
  }
};
