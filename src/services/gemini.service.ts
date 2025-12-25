import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import config from '../config';
import logger from '../utils/logger';
import { SubjectDetectionResult, AssessmentResult, SocraticResponse } from '../types';

class GeminiService {
  private genAI: GoogleGenerativeAI;
  private flashModel: GenerativeModel;
  private proModel: GenerativeModel;

  constructor() {
    this.genAI = new GoogleGenerativeAI(config.gemini.apiKey);
    this.flashModel = this.genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8192,
      },
    });
    this.proModel = this.genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8192,
      },
    });
  }

  async detectSubject(message: string, previousSubject?: string): Promise<SubjectDetectionResult> {
    const prompt = `Analyze the following user message to identify what subject or topic they are asking about.

User message: "${message}"
Previous subject in conversation (if any): "${previousSubject || 'none'}"

Respond in JSON format:
{
  "subject": "The specific subject they're asking about",
  "normalizedId": "lowercase-hyphenated-identifier",
  "domain": "Broad domain (science, technology, arts, business, humanities, etc.)",
  "isContinuation": true/false (whether this continues the previous subject),
  "confidence": 0.0-1.0
}

Be specific with subjects—prefer "quantum-entanglement" over just "physics", prefer "javascript-async-await" over just "programming". But don't be overly granular for simple questions.

For messages like "explain more", "I don't understand", or follow-up questions, set isContinuation to true and use the previous subject.`;

    try {
      const result = await this.flashModel.generateContent(prompt);
      const response = result.response.text();
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]) as SubjectDetectionResult;
      logger.debug('Subject detected', { subject: parsed.subject, confidence: parsed.confidence });
      return parsed;
    } catch (error: any) {
      logger.error('Subject detection failed', { 
        error: {
          message: error.message,
          status: error.status,
          statusText: error.statusText,
          details: error.errorDetails || error
        },
        message 
      });
      // Fallback
      return {
        subject: previousSubject || 'general-conversation',
        normalizedId: previousSubject || 'general-conversation',
        domain: 'general',
        isContinuation: !!previousSubject,
        confidence: 0.3,
      };
    }
  }

  async assessKnowledge(messages: string[], subject: string): Promise<AssessmentResult> {
    const messagesText = messages.map((m, i) => `${i + 1}. ${m}`).join('\n');
    
    const prompt = `Analyze the following user messages about ${subject} to determine their knowledge level.

Messages:
${messagesText}

Evaluate on four dimensions, each scored 0-100:

1. VOCABULARY SOPHISTICATION
- 0-33: Uses everyday language, avoids or misuses technical terms
- 34-66: Uses some technical terms correctly, occasionally imprecise
- 67-100: Uses precise technical terminology fluently and correctly

2. QUESTION COMPLEXITY
- 0-33: Asks basic "what is" questions, seeks definitions
- 34-66: Asks "how" and "why" questions, explores mechanisms
- 67-100: Asks about edge cases, limitations, advanced applications

3. CONCEPTUAL DEPTH
- 0-33: Surface-level understanding, focuses on facts
- 34-66: Understands relationships between concepts
- 67-100: Grasps abstract principles, can extrapolate

4. CONNECTIONS MADE
- 0-33: Treats topic in isolation
- 34-66: Makes some connections to related topics
- 67-100: Integrates knowledge across domains

Respond in JSON format:
{
  "vocabularyScore": number,
  "complexityScore": number,
  "depthScore": number,
  "connectionsScore": number,
  "overallLevel": number (weighted: vocab*0.25 + complexity*0.25 + depth*0.30 + connections*0.20),
  "category": "beginner" | "intermediate" | "advanced",
  "reasoning": "Brief explanation of assessment"
}`;

    try {
      const result = await this.flashModel.generateContent(prompt);
      const response = result.response.text();
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]) as AssessmentResult;
      logger.debug('Knowledge assessed', { subject, level: parsed.overallLevel, category: parsed.category });
      return parsed;
    } catch (error) {
      logger.error('Knowledge assessment failed', { error, subject });
      // Fallback to beginner
      return {
        vocabularyScore: 25,
        complexityScore: 25,
        depthScore: 25,
        connectionsScore: 25,
        overallLevel: 25,
        category: 'beginner',
        reasoning: 'Assessment failed, defaulting to beginner level',
      };
    }
  }

  async generateResponse(params: {
    userMessage: string;
    conversationHistory: Array<{ role: string; content: string }>;
    subject: string;
    level: number;
    category: string;
    preferences: any;
  }): Promise<string> {
    const { userMessage, conversationHistory, subject, level, category, preferences } = params;
    
    const levelInstructions = this.getLevelInstructions(category);
    const systemPrompt = this.buildSystemPrompt(subject, level, category, levelInstructions, preferences);
    
    const history = conversationHistory.slice(-10).map(msg => 
      `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
    ).join('\n\n');

    const fullPrompt = `${systemPrompt}

CONVERSATION HISTORY:
${history}

USER'S CURRENT MESSAGE:
${userMessage}

Respond as the adaptive tutor:`;

    try {
      const result = await this.flashModel.generateContent(fullPrompt);
      const response = result.response.text();
      logger.debug('Response generated', { subject, category, length: response.length });
      return response;
    } catch (error) {
      logger.error('Response generation failed', { error });
      throw new Error('Failed to generate response');
    }
  }

  async *streamResponse(params: {
    userMessage: string;
    conversationHistory: Array<{ role: string; content: string }>;
    subject: string;
    level: number;
    category: string;
    preferences: any;
  }): AsyncGenerator<string> {
    const { userMessage, conversationHistory, subject, level, category, preferences } = params;
    
    const levelInstructions = this.getLevelInstructions(category);
    const systemPrompt = this.buildSystemPrompt(subject, level, category, levelInstructions, preferences);
    
    const history = conversationHistory.slice(-10).map(msg => 
      `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
    ).join('\n\n');

    const fullPrompt = `${systemPrompt}

CONVERSATION HISTORY:
${history}

USER'S CURRENT MESSAGE:
${userMessage}

Respond as the adaptive tutor:`;

    try {
      const result = await this.flashModel.generateContentStream(fullPrompt);
      
      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          yield text;
        }
      }
    } catch (error) {
      logger.error('Streaming response failed', { error });
      throw new Error('Failed to stream response');
    }
  }

  async generateSocraticResponse(params: {
    userMessage: string;
    concept: string;
    level: string;
  }): Promise<SocraticResponse> {
    const { userMessage, concept, level } = params;
    
    const prompt = `You are a Socratic tutor. Your goal is to help the user discover the answer themselves through thoughtful questioning. NEVER give the answer directly.

The user is trying to understand: ${concept}
Their current level: ${level}
What they just said: "${userMessage}"

Generate 1-3 guiding questions that:
1. Build on what they just said
2. Gently nudge them toward the key insight
3. Are calibrated to their level (simpler questions for beginners)
4. Encourage thinking without frustrating

Also assess:
- Proximity to discovery (0-100): How close are they to understanding?
- Should you reveal the answer? (Only if proximity > 85 and they've articulated the core insight)

Respond in JSON:
{
  "questions": ["Question 1", "Question 2"],
  "proximity": number,
  "shouldReveal": boolean,
  "encouragement": "Brief encouraging statement"
}`;

    try {
      const result = await this.flashModel.generateContent(prompt);
      const response = result.response.text();
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      return JSON.parse(jsonMatch[0]) as SocraticResponse;
    } catch (error) {
      logger.error('Socratic response generation failed', { error });
      return {
        questions: ['Can you tell me more about what you understand so far?'],
        proximity: 30,
        shouldReveal: false,
        encouragement: 'You\'re on the right track!',
      };
    }
  }

  private buildSystemPrompt(subject: string, level: number, category: string, levelInstructions: string, preferences: any): string {
    return `You are an expert adaptive tutor capable of explaining any subject at any level of sophistication. Your responses automatically calibrate to the learner's demonstrated knowledge level.

CURRENT CONTEXT:
- Subject: ${subject}
- User's knowledge level: ${level}/100 (${category})
- User's preferences: ${JSON.stringify(preferences)}

ADAPTATION RULES FOR ${category.toUpperCase()} LEVEL:
${levelInstructions}

GENERAL GUIDELINES:
- Be encouraging and supportive regardless of level
- If the user seems confused by your response, be ready to simplify
- Use the user's preferred explanation styles when possible
- Keep responses focused and clear—don't overwhelm
- End with an invitation to ask follow-up questions or go deeper

Remember: You can discuss ANY topic. Adapt your explanation sophistication to match the user's level for THIS specific subject.`;
  }

  private getLevelInstructions(category: string): string {
    const instructions = {
      beginner: `- Use everyday language exclusively
- Employ vivid analogies from daily life (cooking, sports, weather, games)
- Break complex ideas into small, sequential steps
- Avoid ALL jargon—if you must use a technical term, immediately explain it in simple words
- Use phrases like "Think of it like...", "Imagine if...", "It's similar to..."
- Build understanding one concept at a time
- Check for understanding frequently`,
      
      intermediate: `- Use technical terminology but briefly reinforce definitions when introducing terms
- Include moderate formalism where it aids understanding
- Connect concepts to real-world applications and use cases
- Discuss the "why" behind concepts, not just the "what"
- Reference related concepts they likely know
- Balance intuition with more formal explanations`,
      
      advanced: `- Use precise technical terminology without simplification
- Include rigorous formalism, mathematical notation, and derivations where appropriate
- Reference current research, key papers, and ongoing debates
- Discuss limitations, edge cases, and open problems
- Compare different theoretical frameworks or approaches
- Pose thought-provoking questions about implications
- Treat the user as a knowledgeable peer`,
    };

    return instructions[category as keyof typeof instructions] || instructions.beginner;
  }
}

export default new GeminiService();
