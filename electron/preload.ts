import { contextBridge, ipcRenderer } from 'electron';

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

const electronAPI = {
  // Settings (JSON in userData)
  getSettings: <T = unknown>(): Promise<T | null> =>
    ipcRenderer.invoke('settings:get'),
  saveSettings: <T = unknown>(settings: T): Promise<boolean> =>
    ipcRenderer.invoke('settings:save', settings),

  // Google OAuth (credentials are bundled into the build, no args required)
  google: {
    bundleStatus: (): Promise<GoogleBundleStatus> =>
      ipcRenderer.invoke('google:bundleStatus'),
    connect: (): Promise<{ ok: boolean; message: string }> =>
      ipcRenderer.invoke('google:connect'),
    disconnect: (): Promise<{ ok: boolean; message: string }> =>
      ipcRenderer.invoke('google:disconnect'),
    status: (): Promise<GoogleStatus> => ipcRenderer.invoke('google:status'),
    listCalendars: (): Promise<{
      ok: boolean;
      calendars: GoogleCalendar[];
      message?: string;
    }> => ipcRenderer.invoke('calendar:listCalendars'),
    fetchEvents: (opts?: {
      calendarIds?: string[];
      timeMin?: string;
      timeMax?: string;
    }): Promise<{ ok: boolean; events: unknown[]; message?: string }> =>
      ipcRenderer.invoke('calendar:fetchEvents', opts ?? {}),
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

export type ElectronAPI = typeof electronAPI;
