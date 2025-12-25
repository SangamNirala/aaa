import { create } from 'zustand';
import { Message, LevelCategory } from '../types';

interface ChatState {
  currentSessionId: string | null;
  messages: Message[];
  currentSubject: {
    id: string;
    name: string;
    domain: string;
  } | null;
  currentLevel: {
    value: number;
    category: LevelCategory;
  };
  dialogueMode: 'learning' | 'socratic';
  isStreaming: boolean;
  
  setSession: (sessionId: string) => void;
  addMessage: (message: Message) => void;
  updateSubject: (subject: { id: string; name: string; domain: string }) => void;
  updateLevel: (level: { value: number; category: LevelCategory }) => void;
  setDialogueMode: (mode: 'learning' | 'socratic') => void;
  setStreaming: (isStreaming: boolean) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  currentSessionId: null,
  messages: [],
  currentSubject: null,
  currentLevel: {
    value: 0,
    category: 'beginner',
  },
  dialogueMode: 'learning',
  isStreaming: false,
  
  setSession: (sessionId) => set({ currentSessionId: sessionId }),
  
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message],
  })),
  
  updateSubject: (subject) => set({ currentSubject: subject }),
  
  updateLevel: (level) => set({ currentLevel: level }),
  
  setDialogueMode: (mode) => set({ dialogueMode: mode }),
  
  setStreaming: (isStreaming) => set({ isStreaming }),
  
  clearChat: () => set({
    messages: [],
    currentSessionId: null,
    currentSubject: null,
    currentLevel: { value: 0, category: 'beginner' },
  }),
}));
