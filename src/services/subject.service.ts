import SubjectProgress from '../models/SubjectProgress';
import geminiService from './gemini.service';
import logger from '../utils/logger';
import { SubjectDetectionResult } from '../types';

class SubjectService {
  async detectAndTrackSubject(
    userId: string,
    message: string,
    currentSubject?: string
  ): Promise<{ detection: SubjectDetectionResult; progress: any }> {
    // Detect subject
    const detection = await geminiService.detectSubject(message, currentSubject);
    
    // Find or create subject progress
    let progress = await SubjectProgress.findOne({
      userId,
      subjectId: detection.normalizedId,
    });

    if (!progress) {
      progress = await SubjectProgress.create({
        userId,
        subjectId: detection.normalizedId,
        displayName: detection.subject,
        parentDomain: detection.domain,
        firstDetectedAt: new Date(),
        assessment: {
          currentLevel: 0,
          category: 'beginner',
          confidence: 0,
          messagesAnalyzed: 0,
        },
        temporal: {
          firstInteractionAt: new Date(),
          lastInteractionAt: new Date(),
          totalMessages: 0,
        },
        concepts: {
          understood: [],
          confused: [],
        },
      });
      logger.info('New subject created', { userId, subjectId: detection.normalizedId });
    } else {
      // Update last interaction
      progress.temporal.lastInteractionAt = new Date();
      await progress.save();
    }

    return { detection, progress };
  }

  async getSubjectProgress(userId: string, subjectId: string) {
    return SubjectProgress.findOne({ userId, subjectId });
  }

  async getUserSubjects(userId: string) {
    return SubjectProgress.find({ userId }).sort({ 'temporal.lastInteractionAt': -1 });
  }

  async updateSubjectLevel(
    userId: string,
    subjectId: string,
    level: number,
    category: string,
    confidence: number,
    messagesAnalyzed: number
  ) {
    const progress = await SubjectProgress.findOne({ userId, subjectId });
    
    if (progress) {
      progress.assessment.currentLevel = level;
      progress.assessment.category = category as any;
      progress.assessment.confidence = confidence;
      progress.assessment.messagesAnalyzed = messagesAnalyzed;
      progress.temporal.totalMessages += 1;
      await progress.save();
      
      logger.info('Subject level updated', { userId, subjectId, level, category });
    }

    return progress;
  }
}

export default new SubjectService();
