import { AnimatePresence, motion } from 'framer-motion';
import { useUiStore, type SettingsTab } from '@/store/uiStore';
import ClockSettingsForm from './ClockSettingsForm';
import GoogleSettingsPanel from './GoogleSettingsPanel';

const TABS: Array<{ id: SettingsTab; label: string }> = [
  { id: 'clock', label: '시계 설정' },
  { id: 'google', label: 'Google Calendar' },
];

export default function SettingsModal(): JSX.Element {
  const open = useUiStore((s) => s.settingsOpen);
  const tab = useUiStore((s) => s.settingsTab);
  const setTab = useUiStore((s) => s.setSettingsTab);
  const close = useUiStore((s) => s.closeSettings);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between border-b border-council-border px-5 py-3">
              <h2 className="text-base font-bold text-council-text">설정</h2>
              <button
                type="button"
                onClick={close}
                aria-label="닫기"
                className="text-xl text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </header>

            <nav className="flex border-b border-council-border bg-council-light">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex-1 px-4 py-2.5 text-sm font-medium transition ${
                    tab === t.id
                      ? 'border-b-2 border-council-primary bg-white text-council-blue'
                      : 'text-gray-500 hover:text-council-text'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>

            <div className="flex-1 overflow-auto px-5 py-4">
              {tab === 'clock' && <ClockSettingsForm />}
              {tab === 'google' && <GoogleSettingsPanel />}
            </div>

            <footer className="flex justify-end gap-2 border-t border-council-border bg-white px-5 py-3">
              <button
                type="button"
                onClick={close}
                className="rounded-md bg-council-blue px-3 py-1.5 text-sm font-medium text-white hover:bg-council-primary"
              >
                완료
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
