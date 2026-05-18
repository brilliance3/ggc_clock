import { useEffect, useState } from 'react';
import { computeAngles, formatDigitalTime } from '@/utils/clockMath';

interface AnalogClockProps {
  showSecondHand: boolean;
  smoothSecondHand: boolean;
  showDigitalTime: boolean;
}

/**
 * Minimalist analog clock.
 *
 * Visual decisions chosen specifically to differ from the well-known Swiss
 * railway (Mondaine) design:
 *   - Hour markers are filled circles (dots), not rectangular bars
 *   - Hour and minute hands have rounded caps (Mondaine uses square caps)
 *   - The second hand is a thin straight line with no terminal disc
 *   - Second-hand color is a warm amber, not red
 *   - Dial border is a thin neutral gray, not a bold metallic bezel
 */
export default function AnalogClock({
  showSecondHand,
  smoothSecondHand,
  showDigitalTime,
}: AnalogClockProps): JSX.Element {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = smoothSecondHand ? 50 : 1000;
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [smoothSecondHand]);

  const angles = computeAngles(now, smoothSecondHand);

  const HAND_COLOR = '#1F2937';
  const SECOND_COLOR = '#F59E0B'; // warm amber, not Mondaine red
  const BORDER_COLOR = '#E5E7EB';
  const MARKER_COLOR = '#1F2937';

  // 12 dot markers, placed by rotating around the center.
  const markers: JSX.Element[] = [];
  for (let i = 0; i < 12; i++) {
    const isQuarter = i % 3 === 0;
    const r = isQuarter ? 4.5 : 3;
    markers.push(
      <circle
        key={i}
        cx={100}
        cy={16}
        r={r}
        fill={MARKER_COLOR}
        transform={`rotate(${i * 30} 100 100)`}
      />,
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <svg
        viewBox="0 0 200 200"
        className="block w-full max-w-full"
        style={{ aspectRatio: '1 / 1', maxHeight: '78%' }}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="아날로그 시계"
      >
        {/* Dial */}
        <circle
          cx={100}
          cy={100}
          r={98}
          fill="#FFFFFF"
          stroke={BORDER_COLOR}
          strokeWidth={1.5}
        />

        {/* Dot hour markers */}
        {markers}

        {/* Hour hand — thin with rounded ends */}
        <line
          x1={100}
          y1={108}
          x2={100}
          y2={55}
          stroke={HAND_COLOR}
          strokeWidth={5}
          strokeLinecap="round"
          transform={`rotate(${angles.hour} 100 100)`}
          style={{ transition: smoothSecondHand ? 'transform 0.2s linear' : undefined }}
        />

        {/* Minute hand — thinner with rounded ends */}
        <line
          x1={100}
          y1={110}
          x2={100}
          y2={32}
          stroke={HAND_COLOR}
          strokeWidth={3}
          strokeLinecap="round"
          transform={`rotate(${angles.minute} 100 100)`}
          style={{ transition: smoothSecondHand ? 'transform 0.2s linear' : undefined }}
        />

        {/* Second hand — thin amber line, NO terminal disc */}
        {showSecondHand && (
          <line
            x1={100}
            y1={115}
            x2={100}
            y2={28}
            stroke={SECOND_COLOR}
            strokeWidth={1.6}
            strokeLinecap="round"
            transform={`rotate(${angles.second} 100 100)`}
          />
        )}

        {/* Small center pin */}
        <circle cx={100} cy={100} r={3.5} fill={HAND_COLOR} />
      </svg>

      {showDigitalTime && (
        <div
          className="text-center font-mono tracking-widest text-council-text"
          style={{ fontSize: 'clamp(0.85rem, 1.3vw, 1.15rem)' }}
        >
          {formatDigitalTime(now)}
        </div>
      )}
    </div>
  );
}
