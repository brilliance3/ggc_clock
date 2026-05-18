import { useEffect } from 'react';
import MainLayout from './components/layout/MainLayout';
import { useSettingsStore } from './store/settingsStore';
import { useClockStore } from './store/clockStore';
import { useCalendarStore } from './store/calendarStore';
import type { AppSettings } from './types/settings';
import { DEFAULT_APP_SETTINGS } from './types/settings';

export default function App(): JSX.Element {
  const setSettings = useSettingsStore((s) => s.setSettings);
  const markHydrated = useSettingsStore((s) => s.markHydrated);
  const setClockSettings = useClockStore((s) => s.setSettings);
  const refresh = useCalendarStore((s) => s.refresh);
  const syncIntervalMinutes = useSettingsStore(
    (s) => s.settings.syncIntervalMinutes,
  );

  // Load persisted settings on startup.
  useEffect(() => {
    const api = window.electronAPI;
    if (!api?.getSettings) {
      markHydrated();
      return;
    }
    void (async () => {
      const saved = await api.getSettings<AppSettings>();
      if (saved) {
        // Merge with defaults to avoid undefined fields after schema upgrades.
        const merged: AppSettings = {
          ...DEFAULT_APP_SETTINGS,
          ...saved,
          google: { ...DEFAULT_APP_SETTINGS.google, ...(saved.google ?? {}) },
          clock: { ...DEFAULT_APP_SETTINGS.clock, ...(saved.clock ?? {}) },
        };
        setSettings(merged);
        setClockSettings(merged.clock);
      }
      markHydrated();
      // Try to fetch from Google if connected; otherwise sample data is already loaded.
      void refresh();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Periodic auto-sync.
  useEffect(() => {
    if (!syncIntervalMinutes || syncIntervalMinutes <= 0) return undefined;
    const id = setInterval(
      () => void refresh(),
      syncIntervalMinutes * 60 * 1000,
    );
    return () => clearInterval(id);
  }, [syncIntervalMinutes, refresh]);

  return <MainLayout />;
}
