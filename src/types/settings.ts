import type { ClockSettings } from './clock';
import { DEFAULT_CLOCK_SETTINGS } from './clock';

export interface GoogleConfig {
  /** User's selection of which Google calendars to display. */
  selectedCalendarIds: string[];
}

export interface AppSettings {
  theme: 'light' | 'dark';
  calendarView: 'month' | 'week' | 'day' | 'list';
  syncIntervalMinutes: number;
  clock: ClockSettings;
  google: GoogleConfig;
  /** Show sample events when not connected to Google. */
  useSampleWhenDisconnected: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: 'light',
  calendarView: 'month',
  syncIntervalMinutes: 10,
  clock: DEFAULT_CLOCK_SETTINGS,
  google: {
    selectedCalendarIds: [],
  },
  useSampleWhenDisconnected: true,
};
