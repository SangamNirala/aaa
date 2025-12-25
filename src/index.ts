import mongoose from 'mongoose';
import { Server } from 'socket.io';
import http from 'http';
import app from './app';
import config from './config';
import logger from './utils/logger';

// Connect to MongoDB
mongoose.connect(config.mongodb.uri)
  .then(() => {
    logger.info('Connected to MongoDB', { uri: config.mongodb.uri.replace(/\/\/.*@/, '//***@') });
  })
  .catch((error) => {
    logger.error('MongoDB connection failed', { error });
    process.exit(1);
  });

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: config.cors.allowedOrigins,
    credentials: true,
  },
});

// Socket.io connection handling
io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId as string;

  if (!userId) {
    logger.warn('Socket connection rejected: no userId');
    socket.disconnect();
    return;
  }

  logger.info('Socket connected', { userId, socketId: socket.id });

  socket.on('heartbeat', () => {
    socket.emit('heartbeat-ack');
  });

  socket.on('disconnect', () => {
    logger.info('Socket disconnected', { userId, socketId: socket.id });
  });
});

// Make io available to the app
app.set('io', io);

// Start server
server.listen(config.port, () => {
  logger.info(`Server started on port ${config.port}`, {
    env: config.nodeEnv,
    port: config.port,
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    mongoose.connection.close(false).then(() => {
      logger.info('Server closed');
      process.exit(0);
    });
  });
});
