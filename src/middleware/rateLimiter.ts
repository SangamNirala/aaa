import rateLimit from 'express-rate-limit';
import config from '../config';
import { ApiResponse } from '../types';

export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const response: ApiResponse = {
      success: false,
      errorCode: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later',
    };
    res.status(429).json(response);
  },
  keyGenerator: (req) => {
    return req.headers['x-user-id'] as string || req.ip || 'unknown';
  },
});

export const aiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const response: ApiResponse = {
      success: false,
      errorCode: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many AI requests, please try again later',
    };
    res.status(429).json(response);
  },
  keyGenerator: (req) => {
    return req.headers['x-user-id'] as string || req.ip || 'unknown';
  },
});
