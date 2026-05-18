import { useEffect, useState } from 'react';
import type { GoogleBundleStatus, GoogleCalendar, GoogleStatus } from '@/types/electron';
import { useSettingsStore } from '@/store/settingsStore';
import { useCalendarStore } from '@/store/calendarStore';

export default function GoogleSettingsPanel(): JSX.Element {
  const selectedCalendarIds = useSettingsStore(
    (s) => s.settings.google.selectedCalendarIds,
  );
  const updateGoogle = useSettingsStore((s) => s.updateGoogle);
  const syncGoogle = useCalendarStore((s) => s.syncGoogle);

  const [bundle, setBundle] = useState<GoogleBundleStatus | null>(null);
  const [status, setStatus] = useState<GoogleStatus | null>(null);
  const [calendars, setCalendars] = useState<GoogleCalendar[]>([]);
  const [busy, setBusy] = useState<'connect' | 'disconnect' | 'reload' | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const api = window.electronAPI;

  const refreshStatus = async (): Promise<void> => {
    if (!api) return;
    const [b, s] = await Promise.all([api.google.bundleStatus(), api.google.status()]);
    setBundle(b);
    setStatus(s);
    if (s.connected) {
      const list = await api.google.listCalendars();
      if (list.ok) setCalendars(list.calendars);
    } else {
      setCalendars([]);
    }
  };

  useEffect(() => {
    void refreshStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnect = async (): Promise<void> => {
    if (!api) {
      setMsg('Electron 환경에서만 동작합니다.');
      return;
    }
    setBusy('connect');
    setMsg('브라우저에서 Google 로그인을 진행해주세요...');
    const res = await api.google.connect();
    setBusy(null);
    setMsg(res.message);
    if (res.ok) {
      await refreshStatus();
      await syncGoogle();
    }
  };

  const handleDisconnect = async (): Promise<void> => {
    if (!api) return;
    setBusy('disconnect');
    const res = await api.google.disconnect();
    setBusy(null);
    setMsg(res.message);
    await refreshStatus();
  };

  const toggleCalendar = (id: string): void => {
    const cur = new Set(selectedCalendarIds);
    if (cur.has(id)) cur.delete(id);
    else cur.add(id);
    updateGoogle({ selectedCalendarIds: Array.from(cur) });
  };

  const handleSyncNow = async (): Promise<void> => {
    setBusy('reload');
    await syncGoogle();
    setBusy(null);
    setMsg('일정을 새로 가져왔습니다.');
  };

  // ----- Admin hasn't configured OAuth in this build -----
  if (bundle && !bundle.configured) {
    return (
      <div className="flex flex-col gap-3 text-sm">
        <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
          <h3 className="mb-1 text-sm font-semibold text-amber-900">
            관리자 설정이 필요합니다
          </h3>
          <p className="text-xs leading-relaxed text-amber-800">
            이 빌드에는 Google OAuth 자격 증명이 포함되어 있지 않습니다.
            <br />
            관리자가 <code className="rounded bg-amber-100 px-1 font-mono">electron/oauth-config.ts</code>{' '}
            파일에 Client ID와 Client Secret을 입력한 뒤 재빌드해야 사용할 수 있습니다.
          </p>
        </div>
        <details className="text-xs text-gray-500">
          <summary className="cursor-pointer hover:text-gray-700">관리자 설정 안내</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-4 leading-relaxed">
            <li>
              <a
                href="https://console.cloud.google.com/apis/credentials"
                target="_blank"
                rel="noreferrer"
                className="text-council-primary underline"
              >
                Google Cloud Console
              </a>
              에서 <b>Desktop app</b> 유형의 OAuth 클라이언트 생성.
            </li>
            <li>
              발급된 Client ID/Secret을{' '}
              <code className="rounded bg-gray-100 px-1 font-mono">
                electron/oauth-config.ts
              </code>{' '}
              에 입력 후 <code className="font-mono">npm run dist:win</code>으로 재빌드.
            </li>
            <li>새 .exe를 배포하면 사용자는 별도 입력 없이 로그인만 하면 됩니다.</li>
          </ol>
        </details>
      </div>
    );
  }

  // ----- Normal user flow -----
  return (
    <div className="flex flex-col gap-4 text-sm">
      <section>
        <h3 className="mb-2 text-sm font-semibold text-council-text">로그인</h3>
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-council-border bg-council-light p-3">
          <span
            className={`inline-flex h-2 w-2 rounded-full ${
              status?.connected ? 'bg-green-500' : 'bg-gray-300'
            }`}
          />
          <span className="text-xs">
            {status?.connected
              ? `연결됨${status.hasRefreshToken ? ' · 자동 갱신 가능' : ''}`
              : '연결되지 않음'}
          </span>
          <div className="ml-auto flex gap-2">
            {!status?.connected ? (
              <button
                type="button"
                onClick={handleConnect}
                disabled={busy !== null}
                className="rounded-md bg-council-blue px-3 py-1.5 text-xs font-medium text-white hover:bg-council-primary disabled:opacity-60"
              >
                {busy === 'connect'
                  ? '인증 진행 중...'
                  : 'Google 계정으로 로그인'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleSyncNow}
                  disabled={busy !== null}
                  className="rounded-md border border-council-border bg-white px-3 py-1.5 text-xs hover:bg-council-light disabled:opacity-60"
                >
                  지금 동기화
                </button>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={busy !== null}
                  className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 disabled:opacity-60"
                >
                  연결 해제
                </button>
              </>
            )}
          </div>
        </div>
        {!status?.connected && (
          <p className="mt-2 text-xs leading-relaxed text-gray-500">
            "Google 계정으로 로그인"을 누르면 기본 브라우저가 열립니다. 본인의 Google 계정으로 로그인하고 캘린더 읽기 권한을 허용하면 됩니다.
          </p>
        )}
      </section>

      {status?.connected && (
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-council-text">
              표시할 캘린더
            </h3>
            <button
              type="button"
              onClick={refreshStatus}
              className="text-xs text-council-primary hover:underline"
            >
              목록 새로고침
            </button>
          </div>
          {calendars.length === 0 ? (
            <p className="text-xs text-gray-500">
              연결된 캘린더를 불러오는 중입니다...
            </p>
          ) : (
            <ul className="flex max-h-52 flex-col gap-1 overflow-auto rounded-md border border-council-border bg-white p-2">
              {calendars.map((c) => {
                const checked =
                  selectedCalendarIds.length === 0
                    ? c.primary
                    : selectedCalendarIds.includes(c.id);
                return (
                  <li
                    key={c.id}
                    className="flex items-center gap-2 rounded px-1 py-1 hover:bg-council-light"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCalendar(c.id)}
                    />
                    {c.backgroundColor && (
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-sm"
                        style={{ backgroundColor: c.backgroundColor }}
                      />
                    )}
                    <span className="flex-1 truncate text-xs">{c.summary}</span>
                    {c.primary && (
                      <span className="rounded bg-council-primary/10 px-1.5 py-0.5 text-[10px] text-council-blue">
                        기본
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
            선택을 비워두면 기본 캘린더(primary)만 동기화됩니다.
          </p>
        </section>
      )}

      {msg && (
        <div className="rounded-md bg-blue-50 px-3 py-2 text-xs text-blue-800">
          {msg}
        </div>
      )}
    </div>
  );
}
