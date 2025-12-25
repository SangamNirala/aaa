export type LevelCategory = 'beginner' | 'intermediate' | 'advanced';
export type DialogueMode = 'learning' | 'socratic';
export type WorkType = 'student' | 'professional';

export interface Message {
  messageId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  subject?: {
    id: string;
    name: string;
    domain: string;
  };
  assessment?: {
    level: number;
    category: LevelCategory;
  };
}

export interface Subject {
  id: string;
  name: string;
  domain: string;
  level: number;
  category: LevelCategory;
  lastDiscussed: Date;
  totalMessages: number;
}

export interface UserProfile {
  userId: string;
  displayName?: string;
  context: {
    age?: number;
    workType?: WorkType;
  };
  preferences: {
    explanationDepth: 'simple' | 'moderate' | 'detailed';
    analogyTypes: string[];
    learningStyle: string;
  };
  statistics: {
    totalConversations: number;
    totalLearningTimeMinutes: number;
    subjectsExploredCount: number;
    currentStreak: number;
    longestStreak: number;
  };
}

export interface ChatResponse {
  message: string;
  messageId: string;
  sessionId: string;
  subject: {
    id: string;
    name: string;
    domain: string;
  };
  assessment: {
    level: number;
    category: LevelCategory;
    confidence: number;
  };
  comprehension: {
    score: number;
  };
}
