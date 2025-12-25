import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';
import logger from '../utils/logger';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error('Unhandled error', {
    error: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
  });

  const response: ApiResponse = {
    success: false,
    errorCode: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred',
  };

  res.status(500).json(response);
};

export const notFoundHandler = (req: Request, res: Response) => {
  const response: ApiResponse = {
    success: false,
    errorCode: 'NOT_FOUND',
    message: 'Resource not found',
  };

  res.status(404).json(response);
};
