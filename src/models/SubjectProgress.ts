import mongoose, { Schema, Document } from 'mongoose';
import { LevelCategory } from '../types';

export interface ISubjectProgress extends Document {
  userId: string;
  subjectId: string;
  displayName: string;
  parentDomain?: string;
  firstDetectedAt: Date;
  assessment: {
    currentLevel: number;
    category: LevelCategory;
    confidence: number;
    messagesAnalyzed: number;
  };
  temporal: {
    firstInteractionAt: Date;
    lastInteractionAt: Date;
    totalMessages: number;
  };
  concepts: {
    understood: string[];
    confused: string[];
  };
}

const subjectProgressSchema = new Schema<ISubjectProgress>({
  userId: { type: String, required: true, index: true },
  subjectId: { type: String, required: true, index: true },
  displayName: { type: String, required: true },
  parentDomain: { type: String },
  firstDetectedAt: { type: Date, default: Date.now },
  assessment: {
    currentLevel: { type: Number, default: 0, min: 0, max: 100 },
    category: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    confidence: { type: Number, default: 0, min: 0, max: 1 },
    messagesAnalyzed: { type: Number, default: 0 },
  },
  temporal: {
    firstInteractionAt: { type: Date, default: Date.now },
    lastInteractionAt: { type: Date, default: Date.now },
    totalMessages: { type: Number, default: 0 },
  },
  concepts: {
    understood: [{ type: String }],
    confused: [{ type: String }],
  },
});

subjectProgressSchema.index({ userId: 1, subjectId: 1 }, { unique: true });

export default mongoose.model<ISubjectProgress>('SubjectProgress', subjectProgressSchema);
