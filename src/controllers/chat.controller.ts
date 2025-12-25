import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/userResolver';
import { ApiResponse } from '../types';
import sessionService from '../services/session.service';
import subjectService from '../services/subject.service';
import assessmentService from '../services/assessment.service';
import comprehensionService from '../services/comprehension.service';
import geminiService from '../services/gemini.service';
import Message from '../models/Message';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger';

export const sendMessage = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { message, sessionId, mode = 'learning' } = req.body;
    const userId = req.userId;
    const user = req.user;

    // Get or create session
    let session;
    if (sessionId) {
      session = await sessionService.getSession(sessionId);
      if (!session || session.userId !== userId) {
        const response: ApiResponse = {
          success: false,
          errorCode: 'SESSION_NOT_FOUND',
          message: 'Session not found or access denied',
        };
        return res.status(404).json(response);
      }
    } else {
      session = await sessionService.createSession(userId, mode);
    }

    // Detect subject
    const { detection, progress } = await subjectService.detectAndTrackSubject(
      userId,
      message,
      session.currentSubject
    );

    // Add subject to session if new
    if (!detection.isContinuation || !session.currentSubject) {
      await sessionService.addSubjectToSession(session.sessionId, detection.normalizedId);
    }

    // Save user message
    const userMessage = await Message.create({
      messageId: uuidv4(),
      sessionId: session.sessionId,
      role: 'user',
      content: message,
      timestamp: new Date(),
      subjectDetection: {
        detectedSubject: detection.normalizedId,
        confidence: detection.confidence,
      },
    });

    // Analyze comprehension
    const comprehension = comprehensionService.analyzeMessage(session.sessionId, message);

    // Check if assessment is needed
    const shouldAssess = await assessmentService.shouldAssess(
      userId,
      session.sessionId,
      detection.normalizedId
    );

    let assessmentResult;
    if (shouldAssess) {
      assessmentResult = await assessmentService.assessUserLevel(
        userId,
        session.sessionId,
        detection.normalizedId
      );
    } else {
      // Use existing level
      const subjectProgress = await subjectService.getSubjectProgress(userId, detection.normalizedId);
      assessmentResult = {
        level: subjectProgress?.assessment.currentLevel || 25,
        category: subjectProgress?.assessment.category || 'beginner',
        confidence: subjectProgress?.assessment.confidence || 0.3,
      };
    }

    // Get conversation history
    const history = await sessionService.getConversationHistory(session.sessionId, 10);

    // Generate response based on mode
    let aiResponse: string;
    
    if (mode === 'socratic') {
      const socraticResult = await geminiService.generateSocraticResponse({
        userMessage: message,
        concept: detection.subject,
        level: assessmentResult.category,
      });
      
      aiResponse = `${socraticResult.encouragement}\n\n${socraticResult.questions.join('\n\n')}`;
      
      if (socraticResult.shouldReveal) {
        aiResponse += '\n\nYou\'ve got it! Let me confirm your understanding...';
      }
    } else {
      // Adjust level based on comprehension
      let adjustedLevel = assessmentResult.level;
      if (comprehension.score < 40) {
        adjustedLevel = Math.max(0, adjustedLevel - 15);
      } else if (comprehension.score > 75) {
        adjustedLevel = Math.min(100, adjustedLevel + 10);
      }

      aiResponse = await geminiService.generateResponse({
        userMessage: message,
        conversationHistory: history,
        subject: detection.subject,
        level: adjustedLevel,
        category: assessmentResult.category,
        preferences: user.preferences,
      });
    }

    // Save AI message
    const aiMessage = await Message.create({
      messageId: uuidv4(),
      sessionId: session.sessionId,
      role: 'assistant',
      content: aiResponse,
      timestamp: new Date(),
      aiMetrics: {
        explanationLevel: assessmentResult.category,
        subjectAddressed: detection.normalizedId,
      },
    });

    // Update session
    await sessionService.updateSession(session.sessionId, {
      'conversation.messageCount': session.conversation.messageCount + 2,
      'conversation.lastMessageAt': new Date(),
    });

    const response: ApiResponse = {
      success: true,
      data: {
        message: aiResponse,
        messageId: aiMessage.messageId,
        sessionId: session.sessionId,
        subject: {
          id: detection.normalizedId,
          name: detection.subject,
          domain: detection.domain,
        },
        assessment: {
          level: assessmentResult.level,
          category: assessmentResult.category,
          confidence: assessmentResult.confidence,
        },
        comprehension: {
          score: comprehension.score,
        },
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Chat message failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'CHAT_ERROR',
      message: 'Failed to process message',
    };
    res.status(500).json(response);
  }
};

export const streamMessage = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { message, sessionId, mode = 'learning' } = req.body;
    const userId = req.userId;
    const user = req.user;

    // Set up SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Get or create session
    let session;
    if (sessionId) {
      session = await sessionService.getSession(sessionId);
      if (!session || session.userId !== userId) {
        res.write(`data: ${JSON.stringify({ error: 'Session not found' })}\n\n`);
        return res.end();
      }
    } else {
      session = await sessionService.createSession(userId, mode);
    }

    // Detect subject
    const { detection, progress } = await subjectService.detectAndTrackSubject(
      userId,
      message,
      session.currentSubject
    );

    await sessionService.addSubjectToSession(session.sessionId, detection.normalizedId);

    // Save user message
    await Message.create({
      messageId: uuidv4(),
      sessionId: session.sessionId,
      role: 'user',
      content: message,
      timestamp: new Date(),
      subjectDetection: {
        detectedSubject: detection.normalizedId,
        confidence: detection.confidence,
      },
    });

    // Get assessment
    const shouldAssess = await assessmentService.shouldAssess(
      userId,
      session.sessionId,
      detection.normalizedId
    );

    let assessmentResult;
    if (shouldAssess) {
      assessmentResult = await assessmentService.assessUserLevel(
        userId,
        session.sessionId,
        detection.normalizedId
      );
    } else {
      const subjectProgress = await subjectService.getSubjectProgress(userId, detection.normalizedId);
      assessmentResult = {
        level: subjectProgress?.assessment.currentLevel || 25,
        category: subjectProgress?.assessment.category || 'beginner',
        confidence: subjectProgress?.assessment.confidence || 0.3,
      };
    }

    // Send metadata
    res.write(`data: ${JSON.stringify({
      type: 'metadata',
      sessionId: session.sessionId,
      subject: detection,
      assessment: assessmentResult,
    })}\n\n`);

    // Get history
    const history = await sessionService.getConversationHistory(session.sessionId, 10);

    // Stream response
    let fullResponse = '';
    let sequenceNumber = 0;

    for await (const chunk of geminiService.streamResponse({
      userMessage: message,
      conversationHistory: history,
      subject: detection.subject,
      level: assessmentResult.level,
      category: assessmentResult.category,
      preferences: user.preferences,
    })) {
      fullResponse += chunk;
      res.write(`data: ${JSON.stringify({
        type: 'chunk',
        text: chunk,
        sequenceNumber: sequenceNumber++,
      })}\n\n`);
    }

    // Save AI message
    await Message.create({
      messageId: uuidv4(),
      sessionId: session.sessionId,
      role: 'assistant',
      content: fullResponse,
      timestamp: new Date(),
      aiMetrics: {
        explanationLevel: assessmentResult.category,
        subjectAddressed: detection.normalizedId,
      },
    });

    // Send completion
    res.write(`data: ${JSON.stringify({ type: 'complete' })}\n\n`);
    res.end();
  } catch (error) {
    logger.error('Stream message failed', { error });
    res.write(`data: ${JSON.stringify({ type: 'error', message: 'Streaming failed' })}\n\n`);
    res.end();
  }
};

export const submitFeedback = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { messageId, helpful, feedbackText } = req.body;

    const message = await Message.findOne({ messageId });
    
    if (!message) {
      const response: ApiResponse = {
        success: false,
        errorCode: 'MESSAGE_NOT_FOUND',
        message: 'Message not found',
      };
      return res.status(404).json(response);
    }

    message.feedback = { helpful, feedbackText };
    await message.save();

    const response: ApiResponse = {
      success: true,
      data: { message: 'Feedback submitted' },
    };

    res.json(response);
  } catch (error) {
    logger.error('Feedback submission failed', { error });
    const response: ApiResponse = {
      success: false,
      errorCode: 'FEEDBACK_ERROR',
      message: 'Failed to submit feedback',
    };
    res.status(500).json(response);
  }
};
