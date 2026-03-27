import { create } from 'zustand';
import type { Claim } from '../engine/claimGenerator';

interface DemoStats {
  claimsToday: number;
  aiProcessed: number;
  avgProcessingTime: number;
  fraudPrevented: number;
  customerSatisfaction: number;
}

interface DemoState {
  claims: Claim[];
  currentClaim: Claim | null;
  currentStage: number;
  processingSpeed: 'slow' | 'normal' | 'fast';
  autoAdvance: boolean;
  showControls: boolean;
  scenario: 'clean' | 'inflated' | 'staged' | 'serial' | 'total-loss';
  isProcessing: boolean;
  stats: DemoStats;

  setClaims: (claims: Claim[]) => void;
  setCurrentClaim: (claim: Claim | null) => void;
  setCurrentStage: (stage: number) => void;
  nextStage: () => void;
  resetProcessor: () => void;
  setProcessingSpeed: (speed: DemoState['processingSpeed']) => void;
  toggleAutoAdvance: () => void;
  toggleControls: () => void;
  setScenario: (scenario: DemoState['scenario']) => void;
  setIsProcessing: (isProcessing: boolean) => void;
  addClaim: (claim: Claim) => void;
  updateClaimStatus: (id: string, status: Claim['status']) => void;
  setStats: (stats: Partial<DemoStats>) => void;
}

export const useDemoStore = create<DemoState>((set) => ({
  claims: [],
  currentClaim: null,
  currentStage: 1,
  processingSpeed: 'normal',
  autoAdvance: false,
  showControls: false,
  scenario: 'inflated',
  isProcessing: false,
  stats: {
    claimsToday: 147,
    aiProcessed: 118,
    avgProcessingTime: 42,
    fraudPrevented: 287450,
    customerSatisfaction: 94.2,
  },

  setClaims: (claims) => set({ claims }),

  setCurrentClaim: (claim) => set({ currentClaim: claim }),

  setCurrentStage: (stage) => set({ currentStage: stage }),

  nextStage: () =>
    set((state) => ({
      currentStage: Math.min(state.currentStage + 1, 5),
    })),

  resetProcessor: () =>
    set({
      currentStage: 1,
      isProcessing: false,
    }),

  setProcessingSpeed: (processingSpeed) => set({ processingSpeed }),

  toggleAutoAdvance: () =>
    set((state) => ({ autoAdvance: !state.autoAdvance })),

  toggleControls: () =>
    set((state) => ({ showControls: !state.showControls })),

  setScenario: (scenario) => set({ scenario }),

  setIsProcessing: (isProcessing) => set({ isProcessing }),

  addClaim: (claim) =>
    set((state) => ({ claims: [claim, ...state.claims] })),

  updateClaimStatus: (id, status) =>
    set((state) => ({
      claims: state.claims.map((c) =>
        c.id === id ? { ...c, status } : c
      ),
    })),

  setStats: (stats) =>
    set((state) => ({
      stats: { ...state.stats, ...stats },
    })),
}));
