import { useCalendarStore } from '@/store/calendarStore';
import { useUiStore } from '@/store/uiStore';
import { formatKoreanDateTime } from '@/utils/dateFormat';

export default function AppHeader(): JSX.Element {
  const lastSyncedAt = useCalendarStore((s) => s.lastSyncedAt);
  const syncing = useCalendarStore((s) => s.syncing);
  const source = useCalendarStore((s) => s.source);
  const refresh = useCalendarStore((s) => s.refresh);
  const openSettings = useUiStore((s) => s.openSettings);

  const sourceLabel: Record<typeof source, string> = {
    sample: '샘플 데이터',
    google: 'Google Calendar',
    mixed: '혼합',
    none: '없음',
  };

  return (
    <header className="flex flex-wrap items-center justify-end gap-2 border-b border-council-border bg-white px-[clamp(0.75rem,1.5vw,1.25rem)] py-2">
      <div
        className="flex items-center gap-2 text-gray-500"
        style={{ fontSize: 'clamp(0.65rem, 0.9vw, 0.78rem)' }}
      >
        <span className="rounded bg-council-light px-1.5 py-0.5">
          출처: {sourceLabel[source]}
        </span>
        {lastSyncedAt && <span>마지막 동기화 {formatKoreanDateTime(lastSyncedAt)}</span>}

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={syncing}
          className="rounded-md border border-council-border px-2 py-1 hover:bg-council-light disabled:opacity-60"
        >
          {syncing ? '동기화 중...' : '새로고침'}
        </button>

        <button
          type="button"
          onClick={() => openSettings('google')}
          className="rounded-md border border-council-border px-2 py-1 hover:bg-council-light"
        >
          Google 연동
        </button>

        <button
          type="button"
          onClick={() => openSettings('clock')}
          className="rounded-md border border-council-border px-2 py-1 hover:bg-council-light"
          aria-label="설정"
        >
          설정
        </button>
      </div>
    </header>
  );
}
