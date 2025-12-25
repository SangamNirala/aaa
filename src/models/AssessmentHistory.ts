import mongoose, { Schema, Document } from 'mongoose';
import { LevelCategory } from '../types';

export interface IAssessmentHistory extends Document {
  assessmentId: string;
  userId: string;
  sessionId: string;
  subjectId: string;
  timestamp: Date;
  results: {
    knowledgeLevel: number;
    category: LevelCategory;
    vocabularyScore: number;
    complexityScore: number;
    depthScore: number;
    connectionsScore: number;
  };
  context: {
    messagesAnalyzed: number;
    confidence: number;
  };
}

const assessmentHistorySchema = new Schema<IAssessmentHistory>({
  assessmentId: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },
  sessionId: { type: String, required: true },
  subjectId: { type: String, required: true, index: true },
  timestamp: { type: Date, default: Date.now, index: true },
  results: {
    knowledgeLevel: { type: Number, required: true },
    category: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true },
    vocabularyScore: { type: Number, required: true },
    complexityScore: { type: Number, required: true },
    depthScore: { type: Number, required: true },
    connectionsScore: { type: Number, required: true },
  },
  context: {
    messagesAnalyzed: { type: Number, required: true },
    confidence: { type: Number, required: true },
  },
});

export default mongoose.model<IAssessmentHistory>('AssessmentHistory', assessmentHistorySchema);
