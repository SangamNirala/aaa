import { ComprehensionSignal } from '../types';

class ComprehensionService {
  private comprehensionScores: Map<string, number> = new Map();

  analyzeMessage(sessionId: string, message: string): { score: number; signals: ComprehensionSignal[] } {
    const signals: ComprehensionSignal[] = [];
    const lowerMessage = message.toLowerCase();

    // Confusion signals
    if (/(i don't understand|what\?|huh\?|confused|lost)/i.test(lowerMessage)) {
      signals.push({ type: 'confusion', strength: 0.8, timestamp: new Date() });
    }
    if (/(can you explain|what does.*mean|what is)/i.test(lowerMessage)) {
      signals.push({ type: 'confusion', strength: 0.4, timestamp: new Date() });
    }

    // Understanding signals
    if (/(i see|got it|makes sense|understand now|ah|oh i get it)/i.test(lowerMessage)) {
      signals.push({ type: 'understanding', strength: 0.7, timestamp: new Date() });
    }
    if (/(interesting|cool|wow|that's|thanks)/i.test(lowerMessage)) {
      signals.push({ type: 'understanding', strength: 0.5, timestamp: new Date() });
    }

    // Engagement signals (sophisticated follow-ups)
    if (/(what about|how does.*relate|why would|what if)/i.test(lowerMessage)) {
      signals.push({ type: 'engagement', strength: 0.8, timestamp: new Date() });
    }

    // Disengagement signals
    if (message.length < 10 && !/\?/.test(message)) {
      signals.push({ type: 'disengagement', strength: 0.5, timestamp: new Date() });
    }

    // Calculate score
    let currentScore = this.comprehensionScores.get(sessionId) || 70;

    for (const signal of signals) {
      switch (signal.type) {
        case 'confusion':
          currentScore -= signal.strength * 15;
          break;
        case 'understanding':
          currentScore += signal.strength * 10;
          break;
        case 'engagement':
          currentScore += signal.strength * 12;
          break;
        case 'disengagement':
          currentScore -= signal.strength * 8;
          break;
      }
    }

    // Clamp between 0-100
    currentScore = Math.max(0, Math.min(100, currentScore));
    this.comprehensionScores.set(sessionId, currentScore);

    return { score: currentScore, signals };
  }

  getScore(sessionId: string): number {
    return this.comprehensionScores.get(sessionId) || 70;
  }

  resetScore(sessionId: string): void {
    this.comprehensionScores.delete(sessionId);
  }
}

export default new ComprehensionService();
