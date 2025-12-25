import api from './api';
import { ChatResponse } from '../types';

export const chatService = {
  async sendMessage(message: string, sessionId?: string, mode: 'learning' | 'socratic' = 'learning'): Promise<ChatResponse> {
    const response = await api.post('/chat', {
      message,
      sessionId,
      mode,
    });
    return response.data.data;
  },

  async submitFeedback(messageId: string, helpful: boolean, feedbackText?: string) {
    await api.post('/chat/feedback', {
      messageId,
      helpful,
      feedbackText,
    });
  },
};
