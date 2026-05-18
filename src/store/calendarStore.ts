import { create } from 'zustand';
import type { CalendarEvent } from '@/types/calendar';
import { buildSampleEvents } from '@/api/sampleEvents';
import { fetchGoogleEvents } from '@/api/googleCalendar';
import { getCurrentSettings } from './settingsStore';

interface CalendarState {
  events: CalendarEvent[];
  source: 'sample' | 'google' | 'mixed' | 'none';
  lastSyncedAt: string | null;
  syncing: boolean;
  lastError: string | null;
  loadSample: () => void;
  syncGoogle: () => Promise<void>;
  refresh: () => Promise<void>;
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  events: buildSampleEvents(),
  source: 'sample',
  lastSyncedAt: new Date().toISOString(),
  syncing: false,
  lastError: null,

  loadSample: () =>
    set({
      events: buildSampleEvents(),
      source: 'sample',
      lastSyncedAt: new Date().toISOString(),
      lastError: null,
    }),

  syncGoogle: async () => {
    const settings = getCurrentSettings();
    set({ syncing: true, lastError: null });
    try {
      const res = await fetchGoogleEvents({
        calendarIds: settings.google.selectedCalendarIds,
      });
      if (!res.ok) {
        const fallback = settings.useSampleWhenDisconnected ? buildSampleEvents() : [];
        set({
          events: fallback,
          source: fallback.length ? 'sample' : 'none',
          syncing: false,
          lastError: res.message ?? 'Google 동기화 실패',
        });
        return;
      }
      set({
        events: res.events,
        source: 'google',
        lastSyncedAt: new Date().toISOString(),
        syncing: false,
        lastError: null,
      });
    } catch (err) {
      set({
        syncing: false,
        lastError: (err as Error).message ?? 'Google 동기화 중 오류',
      });
    }
  },

  refresh: async () => {
    const api = window.electronAPI;
    if (!api) {
      get().loadSample();
      return;
    }
    const status = await api.google.status();
    if (status.connected) {
      await get().syncGoogle();
    } else if (getCurrentSettings().useSampleWhenDisconnected) {
      get().loadSample();
    } else {
      set({ events: [], source: 'none', lastSyncedAt: new Date().toISOString() });
    }
  },
}));
