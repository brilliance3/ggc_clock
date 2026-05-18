import type { EventType } from '@/types/calendar';

export function classifyEvent(title: string): EventType {
  const t = title.replace(/\s+/g, '');
  if (t.includes('본회의')) return 'plenary';
  if (
    t.includes('특별위원회') ||
    t.includes('특위') ||
    t.includes('예산결산') ||
    t.includes('예결')
  ) {
    return 'specialCommittee';
  }
  if (
    t.includes('위원회') ||
    t.includes('상임위') ||
    t.includes('보건복지') ||
    t.includes('교육') ||
    t.includes('건설교통') ||
    t.includes('문화체육관광') ||
    t.includes('농정해양') ||
    t.includes('도시환경') ||
    t.includes('기획재정') ||
    t.includes('안전행정')
  ) {
    return 'committee';
  }
  if (t.includes('간담회') || t.includes('현장방문') || t.includes('의원')) {
    return 'member';
  }
  return 'other';
}
