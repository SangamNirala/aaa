import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WorkType } from '../types';

interface UserState {
  userId: string | null;
  displayName: string | null;
  context: {
    age: number | null;
    workType: WorkType | null;
  };
  preferences: {
    explanationDepth: 'simple' | 'moderate' | 'detailed';
    analogyTypes: string[];
    learningStyle: string;
  };
  
  setUserId: (userId: string) => void;
  setDisplayName: (name: string) => void;
  updateContext: (age?: number, workType?: WorkType) => void;
  clearContext: () => void;
  updatePreferences: (prefs: Partial<UserState['preferences']>) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      userId: null,
      displayName: null,
      context: {
        age: null,
        workType: null,
      },
      preferences: {
        explanationDepth: 'moderate',
        analogyTypes: ['real-world'],
        learningStyle: 'mixed',
      },
      
      setUserId: (userId) => set({ userId }),
      
      setDisplayName: (name) => set({ displayName: name }),
      
      updateContext: (age, workType) => set((state) => ({
        context: {
          age: age ?? state.context.age,
          workType: workType ?? state.context.workType,
        },
      })),
      
      clearContext: () => set({
        context: { age: null, workType: null },
      }),
      
      updatePreferences: (prefs) => set((state) => ({
        preferences: { ...state.preferences, ...prefs },
      })),
    }),
    {
      name: 'adaptlearn-user',
    }
  )
);
