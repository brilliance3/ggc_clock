import { useClockStore } from '@/store/clockStore';
import type { ClockSettings, ReminderTime } from '@/types/clock';

export default function ClockSettingsForm(): JSX.Element {
  const settings = useClockStore((s) => s.settings);
  const setSettings = useClockStore((s) => s.setSettings);

  const update = (patch: Partial<ClockSettings>): void =>
    setSettings({ ...settings, ...patch });

  const updateReminder = (id: string, patch: Partial<ReminderTime>): void =>
    setSettings({
      ...settings,
      reminderTimes: settings.reminderTimes.map((r) =>
        r.id === id ? { ...r, ...patch } : r,
      ),
    });

  const addReminder = (): void =>
    setSettings({
      ...settings,
      reminderTimes: [
        ...settings.reminderTimes,
        {
          id: `r${Date.now()}`,
          time: '09:00',
          label: '새 알림',
          enabled: true,
        },
      ],
    });

  const removeReminder = (id: string): void =>
    setSettings({
      ...settings,
      reminderTimes: settings.reminderTimes.filter((r) => r.id !== id),
    });

  return (
    <div className="flex flex-col gap-4 text-sm">
      <section>
        <h3 className="mb-2 text-sm font-semibold text-council-text">시계 동작</h3>
        <div className="flex flex-col gap-1">
          <ToggleRow
            label="초침 표시"
            checked={settings.showSecondHand}
            onChange={(v) => update({ showSecondHand: v })}
          />
          <ToggleRow
            label="부드러운 초침 이동"
            checked={settings.smoothSecondHand}
            onChange={(v) => update({ smoothSecondHand: v })}
          />
          <ToggleRow
            label="디지털 시간 표시"
            checked={settings.showDigitalTime}
            onChange={(v) => update({ showDigitalTime: v })}
          />
          <ToggleRow
            label="정각 알림 사용"
            checked={settings.enableHourlyChime}
            onChange={(v) => update({ enableHourlyChime: v })}
          />
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-council-text">알림 시간</h3>
          <button
            type="button"
            onClick={addReminder}
            className="rounded-md bg-council-primary px-2 py-1 text-xs text-white hover:bg-council-blue"
          >
            + 추가
          </button>
        </div>
        <ul className="flex flex-col gap-2">
          {settings.reminderTimes.map((r) => (
            <li
              key={r.id}
              className="flex items-center gap-2 rounded-md border border-council-border bg-council-light px-2 py-1"
            >
              <input
                type="checkbox"
                checked={r.enabled}
                onChange={(e) => updateReminder(r.id, { enabled: e.target.checked })}
              />
              <input
                type="time"
                value={r.time}
                onChange={(e) => updateReminder(r.id, { time: e.target.value })}
                className="rounded border border-council-border bg-white px-1 py-0.5 text-xs"
              />
              <input
                type="text"
                value={r.label}
                onChange={(e) => updateReminder(r.id, { label: e.target.value })}
                className="flex-1 rounded border border-council-border bg-white px-2 py-0.5 text-xs"
              />
              <button
                type="button"
                onClick={() => removeReminder(r.id)}
                className="text-xs text-red-500 hover:underline"
                aria-label="삭제"
              >
                삭제
              </button>
            </li>
          ))}
          {settings.reminderTimes.length === 0 && (
            <li className="text-xs text-gray-400">알림이 없습니다.</li>
          )}
        </ul>
      </section>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}): JSX.Element {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-md px-1 py-1.5 hover:bg-council-light">
      <span>{label}</span>
      <span className="relative inline-flex">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="block h-5 w-9 rounded-full bg-gray-300 transition peer-checked:bg-council-primary" />
        <span className="absolute left-0.5 top-0.5 block h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-4" />
      </span>
    </label>
  );
}
