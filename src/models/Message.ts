import mongoose, { Schema, Document } from 'mongoose';
import { MessageRole } from '../types';

export interface IMessage extends Document {
  messageId: string;
  sessionId: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  subjectDetection?: {
    detectedSubject: string;
    confidence: number;
  };
  userMetrics?: {
    vocabularyScore: number;
    complexityScore: number;
    conceptualDepth: number;
  };
  aiMetrics?: {
    explanationLevel: string;
    subjectAddressed: string;
  };
  feedback?: {
    helpful?: boolean;
    feedbackText?: string;
  };
}

const messageSchema = new Schema<IMessage>({
  messageId: { type: String, required: true, unique: true },
  sessionId: { type: String, required: true, index: true },
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now, index: true },
  subjectDetection: {
    detectedSubject: { type: String },
    confidence: { type: Number },
  },
  userMetrics: {
    vocabularyScore: { type: Number },
    complexityScore: { type: Number },
    conceptualDepth: { type: Number },
  },
  aiMetrics: {
    explanationLevel: { type: String },
    subjectAddressed: { type: String },
  },
  feedback: {
    helpful: { type: Boolean },
    feedbackText: { type: String },
  },
});

export default mongoose.model<IMessage>('Message', messageSchema);
