import { create } from 'zustand';

interface AppState {
  prefersReducedMotion: boolean;
  webglSupported: boolean | null;
  setPrefersReducedMotion: (value: boolean) => void;
  setWebglSupported: (value: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  prefersReducedMotion: false,
  webglSupported: null,
  setPrefersReducedMotion: (value) => set({ prefersReducedMotion: value }),
  setWebglSupported: (value) => set({ webglSupported: value }),
}));
