import { create } from 'zustand';
import type { ClockSettings } from '@/types/clock';
import { DEFAULT_CLOCK_SETTINGS } from '@/types/clock';

interface ClockState {
  settings: ClockSettings;
  setSettings: (s: ClockSettings) => void;
  reset: () => void;
}

export const useClockStore = create<ClockState>((set) => ({
  settings: DEFAULT_CLOCK_SETTINGS,
  setSettings: (settings) => set({ settings }),
  reset: () => set({ settings: DEFAULT_CLOCK_SETTINGS }),
}));
