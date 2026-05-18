export type EventType =
  | 'plenary'
  | 'committee'
  | 'specialCommittee'
  | 'member'
  | 'personal'
  | 'other';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  location?: string;
  start: string; // ISO
  end: string; // ISO
  type: EventType;
  source: 'google' | 'local' | 'sample';
  calendarId?: string;
}

export const EVENT_TYPE_LABEL: Record<EventType, string> = {
  plenary: '본회의',
  committee: '상임위원회',
  specialCommittee: '특별위원회',
  member: '의원 일정',
  personal: '개인 일정',
  other: '기타',
};

export const EVENT_TYPE_COLOR: Record<EventType, string> = {
  plenary: '#2563EB',
  committee: '#8B5CF6',
  specialCommittee: '#22C55E',
  member: '#F59E0B',
  personal: '#6B7280',
  other: '#94A3B8',
};
