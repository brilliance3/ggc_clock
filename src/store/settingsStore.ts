import { create } from 'zustand';
import type { AppSettings, GoogleConfig } from '@/types/settings';
import { DEFAULT_APP_SETTINGS } from '@/types/settings';
import { useClockStore } from './clockStore';

interface SettingsState {
  settings: AppSettings;
  hydrated: boolean;
  setSettings: (s: AppSettings) => void;
  updateGoogle: (patch: Partial<GoogleConfig>) => void;
  patch: (patch: Partial<AppSettings>) => void;
  markHydrated: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: DEFAULT_APP_SETTINGS,
  hydrated: false,
  setSettings: (settings) => set({ settings }),
  updateGoogle: (patchGoogle) =>
    set((state) => ({
      settings: {
        ...state.settings,
        google: { ...state.settings.google, ...patchGoogle },
      },
    })),
  patch: (patchVal) =>
    set((state) => ({ settings: { ...state.settings, ...patchVal } })),
  markHydrated: () => set({ hydrated: true }),
}));

// Persist on every change after initial hydration.
useSettingsStore.subscribe((state) => {
  if (!state.hydrated) return;
  void window.electronAPI?.saveSettings(state.settings);
});

// Clock settings live in their own store (so AnalogClock can re-render cheaply).
// Mirror clock changes into AppSettings so they get persisted to disk.
useClockStore.subscribe((state) => {
  const s = useSettingsStore.getState();
  if (!s.hydrated) return;
  // Skip if nothing changed to avoid an infinite loop.
  if (s.settings.clock === state.settings) return;
  s.patch({ clock: state.settings });
});

// Helper to read current settings synchronously (for non-React modules).
export const getCurrentSettings = (): AppSettings =>
  useSettingsStore.getState().settings;
