import Message from '../models/Message';
import AssessmentHistory from '../models/AssessmentHistory';
import geminiService from './gemini.service';
import subjectService from './subject.service';
import logger from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

class AssessmentService {
  async shouldAssess(userId: string, sessionId: string, subjectId: string): Promise<boolean> {
    // Count user messages for this subject in this session
    const messageCount = await Message.countDocuments({
      sessionId,
      role: 'user',
      'subjectDetection.detectedSubject': subjectId,
    });

    // Assess after 3 messages, then every 5-7 messages
    if (messageCount === 3) return true;
    if (messageCount > 3 && messageCount % 6 === 0) return true;
    
    return false;
  }

  async assessUserLevel(userId: string, sessionId: string, subjectId: string) {
    // Get user messages for this subject
    const messages = await Message.find({
      sessionId,
      role: 'user',
      'subjectDetection.detectedSubject': subjectId,
    }).sort({ timestamp: 1 }).limit(20);

    if (messages.length < 3) {
      // Insufficient data - check if user has history with this subject
      const progress = await subjectService.getSubjectProgress(userId, subjectId);
      
      if (progress && progress.assessment.messagesAnalyzed >= 3) {
        logger.debug('Using previous assessment', { userId, subjectId, level: progress.assessment.currentLevel });
        return {
          level: progress.assessment.currentLevel,
          category: progress.assessment.category,
          confidence: progress.assessment.confidence * 0.8, // Reduce confidence for old data
          isProvisional: true,
        };
      }

      // Default to beginner
      return {
        level: 25,
        category: 'beginner',
        confidence: 0.3,
        isProvisional: true,
      };
    }

    // Perform assessment
    const messageTexts = messages.map(m => m.content);
    const assessment = await geminiService.assessKnowledge(messageTexts, subjectId);

    // Save assessment history
    await AssessmentHistory.create({
      assessmentId: uuidv4(),
      userId,
      sessionId,
      subjectId,
      timestamp: new Date(),
      results: {
        knowledgeLevel: assessment.overallLevel,
        category: assessment.category,
        vocabularyScore: assessment.vocabularyScore,
        complexityScore: assessment.complexityScore,
        depthScore: assessment.depthScore,
        connectionsScore: assessment.connectionsScore,
      },
      context: {
        messagesAnalyzed: messages.length,
        confidence: 0.8,
      },
    });

    // Update subject progress
    await subjectService.updateSubjectLevel(
      userId,
      subjectId,
      assessment.overallLevel,
      assessment.category,
      0.8,
      messages.length
    );

    logger.info('Assessment completed', { 
      userId, 
      subjectId, 
      level: assessment.overallLevel, 
      category: assessment.category 
    });

    return {
      level: assessment.overallLevel,
      category: assessment.category,
      confidence: 0.8,
      isProvisional: false,
      details: assessment,
    };
  }
}

export default new AssessmentService();
