import { motion, AnimatePresence } from 'framer-motion';
import type { CalendarEvent } from '@/types/calendar';
import { EVENT_TYPE_COLOR, EVENT_TYPE_LABEL } from '@/types/calendar';
import { formatKoreanDateTime } from '@/utils/dateFormat';

interface EventDetailModalProps {
  event: CalendarEvent | null;
  onClose: () => void;
}

export default function EventDetailModal({
  event,
  onClose,
}: EventDetailModalProps): JSX.Element {
  return (
    <AnimatePresence>
      {event && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-[440px] max-w-[92vw] rounded-2xl bg-white p-5 shadow-xl"
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <span
                  className="inline-block rounded-full px-2 py-0.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: EVENT_TYPE_COLOR[event.type] }}
                >
                  {EVENT_TYPE_LABEL[event.type]}
                </span>
                <h2 className="mt-2 text-lg font-bold text-council-text">{event.title}</h2>
              </div>
              <button
                type="button"
                className="text-xl text-gray-400 hover:text-gray-600"
                aria-label="닫기"
                onClick={onClose}
              >
                ×
              </button>
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <Row label="일시">
                {formatKoreanDateTime(event.start)} ~ {formatKoreanDateTime(event.end).split(' ')[1]}
              </Row>
              {event.location && <Row label="장소">{event.location}</Row>}
              {event.description && <Row label="설명">{event.description}</Row>}
              <Row label="출처">
                {event.source === 'google'
                  ? 'Google Calendar'
                  : event.source === 'sample'
                  ? '샘플 데이터'
                  : '로컬'}
              </Row>
            </dl>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-council-border px-3 py-1.5 text-sm hover:bg-council-light"
              >
                닫기
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <dt className="w-14 shrink-0 text-gray-500">{label}</dt>
      <dd className="flex-1 text-council-text">{children}</dd>
    </div>
  );
}
