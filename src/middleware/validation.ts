import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';
import { ApiResponse } from '../types';

export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const response: ApiResponse = {
          success: false,
          errorCode: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: { errors: error.errors },
        };
        return res.status(400).json(response);
      }
      next(error);
    }
  };
};

export const chatMessageSchema = z.object({
  message: z.string().min(1).max(5000),
  sessionId: z.string().optional(),
  mode: z.enum(['learning', 'socratic']).optional(),
});

export const feedbackSchema = z.object({
  messageId: z.string(),
  helpful: z.boolean(),
  feedbackText: z.string().optional(),
});

export const preferencesSchema = z.object({
  explanationDepth: z.enum(['simple', 'moderate', 'detailed']).optional(),
  analogyTypes: z.array(z.enum(['real-world', 'mathematical', 'visual', 'historical'])).optional(),
  learningStyle: z.enum(['visual', 'analytical', 'practical', 'mixed']).optional(),
});
