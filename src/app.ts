import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import config from './config';
import { resolveUser } from './middleware/userResolver';
import { generalLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import logger from './utils/logger';

// Routes
import healthRoutes from './routes/health.routes';
import chatRoutes from './routes/chat.routes';
import sessionRoutes from './routes/session.routes';
import profileRoutes from './routes/profile.routes';
import analyticsRoutes from './routes/analytics.routes';

const app = express();

// Security middleware
app.use(helmet());

// CORS
app.use(cors({
  origin: config.cors.allowedOrigins,
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('Request completed', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration,
      userId: req.headers['x-user-id'],
    });
  });
  next();
});

// Health check (no auth required)
app.use('/api/health', healthRoutes);

// Apply rate limiting and user resolution to all other routes
app.use('/api', generalLimiter);
app.use('/api', resolveUser);

// API routes
app.use('/api/chat', chatRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/analytics', analyticsRoutes);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
