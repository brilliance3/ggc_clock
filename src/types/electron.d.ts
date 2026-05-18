export interface GoogleBundleStatus {
  configured: boolean;
}

export interface GoogleStatus {
  connected: boolean;
  expiresAt: number | null;
  hasRefreshToken: boolean;
}

export interface GoogleCalendar {
  id: string;
  summary: string;
  primary: boolean;
  backgroundColor?: string;
  selected: boolean;
}

declare global {
  interface Window {
    electronAPI?: {
      getSettings: <T = unknown>() => Promise<T | null>;
      saveSettings: <T = unknown>(settings: T) => Promise<boolean>;
      google: {
        bundleStatus: () => Promise<GoogleBundleStatus>;
        connect: () => Promise<{ ok: boolean; message: string }>;
        disconnect: () => Promise<{ ok: boolean; message: string }>;
        status: () => Promise<GoogleStatus>;
        listCalendars: () => Promise<{
          ok: boolean;
          calendars: GoogleCalendar[];
          message?: string;
        }>;
        fetchEvents: (opts?: {
          calendarIds?: string[];
          timeMin?: string;
          timeMax?: string;
        }) => Promise<{ ok: boolean; events: unknown[]; message?: string }>;
      };
    };
  }
}

export {};
