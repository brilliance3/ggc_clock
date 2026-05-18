import AnalogClock from './AnalogClock';
import { useClockStore } from '@/store/clockStore';
import { useUiStore } from '@/store/uiStore';

export default function ClockCard(): JSX.Element {
  const settings = useClockStore((s) => s.settings);
  const openSettings = useUiStore((s) => s.openSettings);

  return (
    <div
      className="relative mx-auto flex w-full flex-col items-center justify-center rounded-2xl bg-white shadow-md"
      style={{
        aspectRatio: '1 / 1',
        padding: 'clamp(0.5rem, 1.2vw, 1rem)',
        maxWidth: 'clamp(220px, 100%, 340px)',
      }}
    >
      <button
        type="button"
        className="absolute right-2 top-2 z-10 rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-council-text"
        onClick={() => openSettings('clock')}
        aria-label="설정 열기"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      </button>

      <AnalogClock
        showSecondHand={settings.showSecondHand}
        smoothSecondHand={settings.smoothSecondHand}
        showDigitalTime={settings.showDigitalTime}
      />
    </div>
  );
}
