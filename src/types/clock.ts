export interface ReminderTime {
  id: string;
  time: string; // 'HH:mm'
  label: string;
  enabled: boolean;
}

export interface ClockSettings {
  showSecondHand: boolean;
  smoothSecondHand: boolean;
  showDigitalTime: boolean;
  enableHourlyChime: boolean;
  reminderTimes: ReminderTime[];
}

export const DEFAULT_CLOCK_SETTINGS: ClockSettings = {
  showSecondHand: true,
  smoothSecondHand: true,
  showDigitalTime: true,
  enableHourlyChime: false,
  reminderTimes: [
    { id: 'r1', time: '09:00', label: '회의 준비', enabled: true },
    { id: 'r2', time: '10:00', label: '상임위 시작', enabled: true },
    { id: 'r3', time: '14:00', label: '본회의 준비', enabled: false },
  ],
};
