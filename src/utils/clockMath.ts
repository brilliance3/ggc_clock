export interface HandAngles {
  hour: number;
  minute: number;
  second: number;
}

export function computeAngles(now: Date, smoothSecond: boolean): HandAngles {
  const ms = now.getMilliseconds();
  const seconds = now.getSeconds() + (smoothSecond ? ms / 1000 : 0);
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  return {
    hour: hours * 30, // 360 / 12
    minute: minutes * 6, // 360 / 60
    second: seconds * 6,
  };
}

export function formatDigitalTime(now: Date): string {
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}
