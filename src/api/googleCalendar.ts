import type { CalendarEvent } from '@/types/calendar';
import { classifyEvent } from '@/utils/eventClassifier';

interface GoogleEventRaw {
  id?: string;
  summary?: string;
  description?: string;
  location?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
  _calendarId?: string;
}

function toIso(s: { dateTime?: string; date?: string } | undefined): string {
  if (!s) return '';
  if (s.dateTime) return s.dateTime;
  if (s.date) return `${s.date}T00:00:00`;
  return '';
}

export function mapGoogleEvents(raw: GoogleEventRaw[]): CalendarEvent[] {
  return raw.map((evt, i) => {
    const title = evt.summary ?? '(제목 없음)';
    return {
      id: evt.id ?? `g-${i}`,
      title,
      description: evt.description,
      location: evt.location,
      start: toIso(evt.start),
      end: toIso(evt.end),
      type: classifyEvent(title),
      source: 'google',
      calendarId: evt._calendarId,
    };
  });
}

export interface GoogleSyncOptions {
  calendarIds?: string[];
  timeMin?: string;
  timeMax?: string;
}

export async function fetchGoogleEvents(
  opts: GoogleSyncOptions = {},
): Promise<{ ok: boolean; events: CalendarEvent[]; message?: string }> {
  const api = window.electronAPI;
  if (!api) {
    return {
      ok: false,
      events: [],
      message: 'Electron 환경에서만 동작합니다.',
    };
  }
  const res = await api.google.fetchEvents(opts);
  if (!res.ok) {
    return { ok: false, events: [], message: res.message };
  }
  return { ok: true, events: mapGoogleEvents(res.events as GoogleEventRaw[]) };
}
