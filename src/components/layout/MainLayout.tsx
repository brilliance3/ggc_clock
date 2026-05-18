import ClockCard from '@/components/clock/ClockCard';
import CalendarView from '@/components/calendar/CalendarView';
import SettingsModal from '@/components/settings/SettingsModal';
import AppHeader from './AppHeader';
import { useCalendarStore } from '@/store/calendarStore';
import { EVENT_TYPE_COLOR, EVENT_TYPE_LABEL } from '@/types/calendar';
import { formatTime } from '@/utils/dateFormat';

export default function MainLayout(): JSX.Element {
  const events = useCalendarStore((s) => s.events);
  const lastError = useCalendarStore((s) => s.lastError);

  // Today's events
  const todayKey = new Date().toISOString().slice(0, 10);
  const todays = events
    .filter((e) => e.start.slice(0, 10) === todayKey)
    .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <div className="flex h-screen min-h-0 flex-col bg-council-light app-shell">
      <AppHeader />

      {lastError && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-1 text-xs text-red-700">
          ⚠ {lastError}
        </div>
      )}

      <main
        className="grid min-h-0 flex-1 gap-[clamp(0.5rem,1vw,1rem)] overflow-hidden p-[clamp(0.5rem,1vw,1rem)]"
        style={{
          gridTemplateColumns: 'minmax(220px, clamp(240px, 28%, 360px)) minmax(0, 1fr)',
        }}
      >
        {/* Left column: clock + today summary */}
        <section className="flex min-h-0 flex-col gap-[clamp(0.5rem,1vw,0.85rem)] overflow-auto pr-1">
          <ClockCard />

          <div className="rounded-2xl bg-white p-3 shadow-md">
            <h2
              className="mb-2 font-bold text-council-text"
              style={{ fontSize: 'clamp(0.78rem, 1.1vw, 0.95rem)' }}
            >
              오늘 일정
            </h2>
            {todays.length === 0 ? (
              <p
                className="text-gray-400"
                style={{ fontSize: 'clamp(0.65rem, 0.9vw, 0.78rem)' }}
              >
                오늘 등록된 일정이 없습니다.
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {todays.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-start gap-2 rounded-md bg-council-light px-2 py-1.5"
                  >
                    <span
                      className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: EVENT_TYPE_COLOR[e.type] }}
                    />
                    <div
                      className="min-w-0 flex-1"
                      style={{ fontSize: 'clamp(0.65rem, 0.9vw, 0.78rem)' }}
                    >
                      <div className="truncate font-medium text-council-text">
                        {e.title}
                      </div>
                      <div className="truncate text-gray-500">
                        {formatTime(e.start)} ~ {formatTime(e.end)}
                        {e.location ? ` · ${e.location}` : ''}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl bg-white p-3 shadow-md">
            <h2
              className="mb-2 font-bold text-council-text"
              style={{ fontSize: 'clamp(0.78rem, 1.1vw, 0.95rem)' }}
            >
              일정 유형 범례
            </h2>
            <ul
              className="grid grid-cols-2 gap-1 text-gray-600"
              style={{ fontSize: 'clamp(0.6rem, 0.85vw, 0.72rem)' }}
            >
              {(Object.keys(EVENT_TYPE_LABEL) as (keyof typeof EVENT_TYPE_LABEL)[]).map(
                (t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: EVENT_TYPE_COLOR[t] }}
                    />
                    <span>{EVENT_TYPE_LABEL[t]}</span>
                  </li>
                ),
              )}
            </ul>
          </div>
        </section>

        {/* Right column: calendar */}
        <section className="flex h-full min-h-0 min-w-0 flex-col">
          <CalendarView events={events} />
        </section>
      </main>

      <SettingsModal />
    </div>
  );
}
