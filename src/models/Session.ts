import mongoose, { Schema, Document } from 'mongoose';
import { SessionStatus, DialogueMode } from '../types';

export interface ISession extends Document {
  sessionId: string;
  userId: string;
  startedAt: Date;
  endedAt?: Date;
  status: SessionStatus;
  durationMinutes: number;
  conversation: {
    messageCount: number;
    lastMessageAt: Date;
    subjectsDiscussed: string[];
  };
  context: {
    summary?: string;
    keyPoints: string[];
  };
  mode: DialogueMode;
  currentSubject?: string;
  assessmentSnapshots: Map<string, { startLevel: number; endLevel?: number }>;
}

const sessionSchema = new Schema<ISession>({
  sessionId: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true, index: true },
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date },
  status: { type: String, enum: ['active', 'paused', 'completed'], default: 'active', index: true },
  durationMinutes: { type: Number, default: 0 },
  conversation: {
    messageCount: { type: Number, default: 0 },
    lastMessageAt: { type: Date, default: Date.now },
    subjectsDiscussed: [{ type: String }],
  },
  context: {
    summary: { type: String },
    keyPoints: [{ type: String }],
  },
  mode: { type: String, enum: ['learning', 'socratic'], default: 'learning' },
  currentSubject: { type: String },
  assessmentSnapshots: { type: Map, of: Schema.Types.Mixed, default: {} },
});

sessionSchema.index({ createdAt: -1 });

export default mongoose.model<ISession>('Session', sessionSchema);
