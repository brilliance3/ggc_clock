import type { IpcMain } from 'electron';
import {
  clearTokens,
  getValidAccessToken,
  loadTokens,
  startOAuthFlow,
} from './google-auth';
import { hasBundledOAuth } from '../oauth-config';

interface GoogleCalendarListItem {
  id: string;
  summary: string;
  primary?: boolean;
  backgroundColor?: string;
  selected?: boolean;
}

interface FetchEventsOptions {
  calendarIds?: string[];
  timeMin?: string;
  timeMax?: string;
}

export function registerCalendarHandlers(ipc: IpcMain): void {
  // --- Bundle status (so UI can show appropriate messaging) ---

  ipc.handle('google:bundleStatus', () => ({
    configured: hasBundledOAuth(),
  }));

  // --- Auth lifecycle ---

  ipc.handle('google:connect', async () => {
    try {
      await startOAuthFlow();
      return { ok: true, message: 'Google 계정이 연결되었습니다.' };
    } catch (err) {
      return {
        ok: false,
        message: (err as Error).message ?? 'Google 인증 실패',
      };
    }
  });

  ipc.handle('google:disconnect', () => {
    clearTokens();
    return { ok: true, message: '연결이 해제되었습니다.' };
  });

  ipc.handle('google:status', () => {
    const tokens = loadTokens();
    return {
      connected: !!tokens,
      expiresAt: tokens?.expires_at ?? null,
      hasRefreshToken: !!tokens?.refresh_token,
    };
  });

  // --- Calendar API ---

  ipc.handle('calendar:listCalendars', async () => {
    try {
      const token = await getValidAccessToken();
      if (!token) {
        return { ok: false, message: '로그인이 필요합니다.', calendars: [] };
      }
      const resp = await fetch(
        'https://www.googleapis.com/calendar/v3/users/me/calendarList',
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!resp.ok) {
        return {
          ok: false,
          message: `캘린더 목록 가져오기 실패: ${await resp.text()}`,
          calendars: [],
        };
      }
      const data = (await resp.json()) as { items?: GoogleCalendarListItem[] };
      return {
        ok: true,
        calendars: (data.items ?? []).map((c) => ({
          id: c.id,
          summary: c.summary,
          primary: !!c.primary,
          backgroundColor: c.backgroundColor,
          selected: !!c.selected || !!c.primary,
        })),
      };
    } catch (err) {
      return {
        ok: false,
        message: (err as Error).message ?? '알 수 없는 오류',
        calendars: [],
      };
    }
  });

  ipc.handle(
    'calendar:fetchEvents',
    async (_evt, opts: FetchEventsOptions = {}) => {
      try {
        const token = await getValidAccessToken();
        if (!token) {
          return { ok: false, message: '로그인이 필요합니다.', events: [] };
        }

        const cids =
          opts.calendarIds && opts.calendarIds.length > 0
            ? opts.calendarIds
            : ['primary'];

        const now = new Date();
        const defaultMin = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const defaultMax = new Date(now.getFullYear(), now.getMonth() + 6, 0);

        const baseParams = new URLSearchParams({
          timeMin: opts.timeMin ?? defaultMin.toISOString(),
          timeMax: opts.timeMax ?? defaultMax.toISOString(),
          singleEvents: 'true',
          orderBy: 'startTime',
          maxResults: '250',
        });

        const all: unknown[] = [];
        for (const cid of cids) {
          const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(cid)}/events?${baseParams.toString()}`;
          const resp = await fetch(url, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!resp.ok) {
            return {
              ok: false,
              message: `${cid}: ${await resp.text()}`,
              events: [],
            };
          }
          const data = (await resp.json()) as {
            items?: Array<Record<string, unknown>>;
          };
          for (const item of data.items ?? []) {
            all.push({ ...item, _calendarId: cid });
          }
        }
        return { ok: true, events: all };
      } catch (err) {
        return {
          ok: false,
          message: (err as Error).message ?? '알 수 없는 오류',
          events: [],
        };
      }
    },
  );
}
