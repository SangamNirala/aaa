export type LevelCategory = 'beginner' | 'intermediate' | 'advanced';
export type DialogueMode = 'learning' | 'socratic';
export type SessionStatus = 'active' | 'paused' | 'completed';
export type MessageRole = 'user' | 'assistant' | 'system';
export type ExplanationDepth = 'simple' | 'moderate' | 'detailed';
export type AnalogyType = 'real-world' | 'mathematical' | 'visual' | 'historical';
export type LearningStyle = 'visual' | 'analytical' | 'practical' | 'mixed';

export interface SubjectDetectionResult {
  subject: string;
  normalizedId: string;
  domain: string;
  isContinuation: boolean;
  confidence: number;
}

export interface AssessmentResult {
  vocabularyScore: number;
  complexityScore: number;
  depthScore: number;
  connectionsScore: number;
  overallLevel: number;
  category: LevelCategory;
  reasoning: string;
}

export interface UserPreferences {
  explanationDepth: ExplanationDepth;
  analogyTypes: AnalogyType[];
  learningStyle: LearningStyle;
}

export interface ComprehensionSignal {
  type: 'confusion' | 'understanding' | 'engagement' | 'disengagement';
  strength: number;
  timestamp: Date;
}

export interface SocraticResponse {
  questions: string[];
  proximity: number;
  shouldReveal: boolean;
  encouragement: string;
}

export interface StreamChunk {
  text: string;
  sequenceNumber: number;
  isComplete: boolean;
}

export interface ErrorResponse {
  success: false;
  errorCode: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface SuccessResponse<T = unknown> {
  success: true;
  data: T;
}

export type ApiResponse<T = unknown> = SuccessResponse<T> | ErrorResponse;
