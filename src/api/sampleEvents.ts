import type { CalendarEvent } from '@/types/calendar';
import { classifyEvent } from '@/utils/eventClassifier';

interface Raw {
  date: string; // YYYY-MM-DD
  start: string; // HH:mm
  end: string; // HH:mm
  title: string;
  location?: string;
  description?: string;
}

// Virtual schedule for 2026.05 (current month).
const RAW: Raw[] = [
  // Week 1
  {
    date: '2026-05-04',
    start: '10:00',
    end: '12:00',
    title: '제390회 임시회 본회의 준비',
    location: '본회의장',
    description: '의사일정 점검 및 회의자료 검토',
  },
  // Week 2 - 본회의 / 상임위 집중
  {
    date: '2026-05-11',
    start: '10:00',
    end: '12:00',
    title: '제390회 임시회 본회의',
    location: '본회의장',
    description: '제1차 본회의',
  },
  {
    date: '2026-05-11',
    start: '14:00',
    end: '17:00',
    title: '1차) 교육행정위원회',
    location: '교육행정위원회 회의실',
  },
  {
    date: '2026-05-12',
    start: '10:00',
    end: '12:30',
    title: '1차) 보건복지위원회',
    location: '보건복지위원회 회의실',
  },
  {
    date: '2026-05-12',
    start: '14:00',
    end: '17:00',
    title: '1차) 문화체육관광위원회',
    location: '문화체육관광위원회 회의실',
  },
  {
    date: '2026-05-13',
    start: '10:00',
    end: '12:30',
    title: '2차) 농정해양위원회',
    location: '농정해양위원회 회의실',
  },
  {
    date: '2026-05-14',
    start: '10:00',
    end: '12:30',
    title: '2차) 건설교통위원회',
    location: '건설교통위원회 회의실',
  },
  {
    date: '2026-05-15',
    start: '10:00',
    end: '12:30',
    title: '2차) 도시환경위원회',
    location: '도시환경위원회 회의실',
  },
  // Week 3 - 의원 일정
  {
    date: '2026-05-18',
    start: '10:00',
    end: '11:30',
    title: '의원 정책 간담회',
    location: '제1세미나실',
    description: '교육·복지 정책 의제 사전 협의',
  },
  {
    date: '2026-05-18',
    start: '15:00',
    end: '17:00',
    title: '현장방문: 수원 도시재생 사업지',
    location: '수원시 팔달구',
  },
  {
    date: '2026-05-19',
    start: '10:00',
    end: '12:00',
    title: '제390회 임시회 본회의',
    location: '본회의장',
    description: '제2차 본회의 (안건 처리)',
  },
  {
    date: '2026-05-20',
    start: '14:00',
    end: '17:00',
    title: '1차) 안전행정위원회',
    location: '안전행정위원회 회의실',
  },
  // Week 4 - 예결위 활동
  {
    date: '2026-05-26',
    start: '10:00',
    end: '12:30',
    title: '1차) 예산결산특별위원회',
    location: '예결특위 회의실',
  },
  {
    date: '2026-05-27',
    start: '10:00',
    end: '12:30',
    title: '2차) 예산결산특별위원회',
    location: '예결특위 회의실',
  },
  {
    date: '2026-05-28',
    start: '16:00',
    end: '18:00',
    title: '2차) 기획재정위원회',
    location: '기획재정위원회 회의실',
  },
  {
    date: '2026-05-29',
    start: '10:00',
    end: '11:30',
    title: '의원 개인 일정 메모',
    description: '주말 지역구 일정 조율',
  },
];

export function buildSampleEvents(): CalendarEvent[] {
  return RAW.map((r, idx) => {
    const startIso = `${r.date}T${r.start}:00`;
    const endIso = `${r.date}T${r.end}:00`;
    return {
      id: `s-${idx + 1}`,
      title: r.title,
      description: r.description,
      location: r.location,
      start: startIso,
      end: endIso,
      type: classifyEvent(r.title),
      source: 'sample' as const,
    };
  });
}
