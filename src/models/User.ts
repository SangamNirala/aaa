import mongoose, { Schema, Document } from 'mongoose';
import { UserPreferences } from '../types';

export interface IUser extends Document {
  userId: string;
  displayName?: string;
  createdAt: Date;
  lastActiveAt: Date;
  preferences: UserPreferences;
  statistics: {
    totalConversations: number;
    totalLearningTimeMinutes: number;
    subjectsExploredCount: number;
    currentStreak: number;
    longestStreak: number;
    lastSessionDate?: Date;
  };
}

const userSchema = new Schema<IUser>({
  userId: { type: String, required: true, unique: true, index: true },
  displayName: { type: String },
  createdAt: { type: Date, default: Date.now },
  lastActiveAt: { type: Date, default: Date.now },
  preferences: {
    explanationDepth: { type: String, enum: ['simple', 'moderate', 'detailed'], default: 'moderate' },
    analogyTypes: [{ type: String, enum: ['real-world', 'mathematical', 'visual', 'historical'] }],
    learningStyle: { type: String, enum: ['visual', 'analytical', 'practical', 'mixed'], default: 'mixed' },
  },
  statistics: {
    totalConversations: { type: Number, default: 0 },
    totalLearningTimeMinutes: { type: Number, default: 0 },
    subjectsExploredCount: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastSessionDate: { type: Date },
  },
});

export default mongoose.model<IUser>('User', userSchema);
