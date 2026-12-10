import Papa from 'papaparse';
import { DriveResource, IeltsSkill } from '../types';

export function classifyStage(folder: string, name: string): 1 | 2 | 3 | 4 {
  const s = `${folder} ${name}`.toLowerCase();
  if (
    s.includes('cambridge ielts academic 15') ||
    s.includes('cam 20') ||
    s.includes('cambridge ielts 20')
  ) {
    return 4;
  }
  if (
    s.includes('advantage writing') ||
    s.includes('idea for writing') ||
    s.includes('cambridge guide')
  ) {
    return 3;
  }
  if (
    s.includes('complete ielts') ||
    s.includes('sách colin') ||
    s.includes('collins') ||
    s.includes('cambridge vocabulary')
  ) {
    return 2;
  }
  return 1;
}

export function classifySkill(folder: string, name: string): IeltsSkill {
  const s = `${folder} ${name}`.toLowerCase();
  if (s.includes('grammar')) return 'Grammar';
  if (s.includes('phrasal') || s.includes('vocabulary') || s.includes('voacbulary') || s.includes('key words')) {
    return 'Vocab';
  }
  if (s.includes('listening')) return 'Listening';
  if (s.includes('reading')) return 'Reading';
  if (s.includes('writing')) return 'Writing';
  if (s.includes('speaking')) return 'Speaking';
  // General full-test books (Complete IELTS, Cambridge 15-20, Official Guide, Collins Practice Tests)
  if (s.includes('cambridge ielts') || s.includes('cam 20') || s.includes('practice-tests')) {
    return 'Reading';
  }
  return 'Reading';
}

export function isOutputSkill(skill: IeltsSkill): boolean {
  return skill === 'Writing' || skill === 'Speaking';
}

export function toDrivePreviewUrl(url: string): string {
  if (!url) return '';
  return url.replace(/\/view(\?.*)?$/, '/preview');
}

export async function loadDriveCurriculum(): Promise<DriveResource[]> {
  const res = await fetch(`${import.meta.env.BASE_URL}tai-lieu-drive.csv`);
  const csvText = await res.text();
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });
  return parsed.data
    .filter((row) => row['Tên tài liệu'] && row['Link xem/nhúng'])
    .map((row, idx) => {
      const folder = row['Thư mục'] || '';
      const name = row['Tên tài liệu'] || '';
      const viewUrl = row['Link xem/nhúng'] || '';
      const skill = classifySkill(folder, name);
      return {
        id: `doc:${name.trim() || idx}`,
        folder,
        name,
        mimeType: row['Loại file'] || '',
        viewUrl,
        previewUrl: toDrivePreviewUrl(viewUrl),
        stage: classifyStage(folder, name),
        skill,
        category: isOutputSkill(skill) ? 'Output' : 'Input',
      };
    });
}

export interface DailyLessonPlan {
  dayNumber: number; // 1..280 (40 weeks)
  weekNumber: number; // 1..40
  focusMode: '70% Input' | '30% Output';
  lessons: DriveResource[];
}

/**
 * Chia lộ trình 40 tuần (280 ngày) theo tỷ lệ 70% Input (Thứ 2-6 / 5 ngày) và 30% Output (Thứ 7-CN / 2 ngày),
 * ưu tiên các tài liệu chưa hoàn thành trong giai đoạn hiện tại.
 */
export function getTodayCurriculum(
  allDocs: DriveResource[],
  currentStage: number,
  startDateISO: string,
  completedDocs: string[]
): DailyLessonPlan {
  const start = new Date(startDateISO + 'T00:00:00');
  const now = new Date();
  const diffDays = Math.max(
    0,
    Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  );
  const dayNumber = (diffDays % 280) + 1;
  const weekNumber = Math.ceil(dayNumber / 7);
  const dayOfWeekIdx = (dayNumber - 1) % 7; // 0..4 => Input (71%), 5..6 => Output (29%)
  const isOutputDay = dayOfWeekIdx >= 5;

  const stageDocs = allDocs.filter((d) => d.stage === currentStage);
  const pool = stageDocs.length > 0 ? stageDocs : allDocs;

  const inputPool = pool.filter((d) => d.category === 'Input');
  const outputPool = pool.filter((d) => d.category === 'Output');

  const pickFrom = (list: DriveResource[], count: number, offset: number): DriveResource[] => {
    if (list.length === 0) return [];
    const uncompleted = list.filter((d) => !completedDocs.includes(d.id));
    const source = uncompleted.length >= count ? uncompleted : list;
    const picked: DriveResource[] = [];
    for (let i = 0; i < Math.min(count, source.length); i++) {
      picked.push(source[(offset + i) % source.length]);
    }
    return picked;
  };

  let lessons: DriveResource[] = [];
  if (isOutputDay) {
    // 30% Output day: ưu tiên Writing + Speaking, kèm 1 Input bổ trợ nếu thiếu Output
    const outs = pickFrom(outputPool.length > 0 ? outputPool : allDocs.filter((d) => d.category === 'Output'), 2, dayNumber);
    const ins = pickFrom(inputPool.length > 0 ? inputPool : allDocs.filter((d) => d.category === 'Input'), 1, dayNumber);
    lessons = [...outs, ...ins].slice(0, 3);
  } else {
    // 70% Input day: ưu tiên Grammar / Vocab / Listening / Reading
    const ins = pickFrom(inputPool.length > 0 ? inputPool : pool, 2, dayNumber);
    const extra = pickFrom(pool.filter((d) => !ins.some((x) => x.id === d.id)), 1, dayNumber);
    lessons = [...ins, ...extra].slice(0, 3);
  }

  return {
    dayNumber,
    weekNumber,
    focusMode: isOutputDay ? '30% Output' : '70% Input',
    lessons,
  };
}

export interface DayScheduleItem {
  dayNumber: number; // 1..280
  weekdayLabel: string; // Thứ 2..Chủ nhật
  stage: 1 | 2 | 3 | 4;
  focusMode: '70% Input' | '30% Output';
  lessons: DriveResource[];
}

const WEEKDAY_LABELS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

export function getStageForWeek(weekNumber: number): 1 | 2 | 3 | 4 {
  if (weekNumber <= 8) return 1;
  if (weekNumber <= 20) return 2;
  if (weekNumber <= 32) return 3;
  return 4;
}

/**
 * Sinh lịch học đầy đủ 7 ngày cho bất kỳ tuần nào (Tuần 1 -> Tuần 40)
 */
export function getWeekCurriculum(
  allDocs: DriveResource[],
  weekNumber: number
): DayScheduleItem[] {
  const stage = getStageForWeek(weekNumber);
  const stageDocs = allDocs.filter((d) => d.stage === stage);
  const pool = stageDocs.length > 0 ? stageDocs : allDocs;
  const inputPool = pool.filter((d) => d.category === 'Input');
  const outputPool = pool.filter((d) => d.category === 'Output');

  const pickSlice = (list: DriveResource[], count: number, offset: number): DriveResource[] => {
    if (list.length === 0) return [];
    const res: DriveResource[] = [];
    for (let i = 0; i < Math.min(count, list.length); i++) {
      res.push(list[(offset + i) % list.length]);
    }
    return res;
  };

  return WEEKDAY_LABELS.map((weekdayLabel, idx) => {
    const dayNumber = (weekNumber - 1) * 7 + idx + 1;
    const isOutputDay = idx >= 5; // Thứ 7 & Chủ nhật = 30% Output
    let lessons: DriveResource[] = [];
    if (isOutputDay) {
      const outs = pickSlice(
        outputPool.length > 0 ? outputPool : allDocs.filter((d) => d.category === 'Output'),
        2,
        dayNumber
      );
      const ins = pickSlice(inputPool.length > 0 ? inputPool : pool, 1, dayNumber);
      lessons = [...outs, ...ins].slice(0, 3);
    } else {
      const ins = pickSlice(inputPool.length > 0 ? inputPool : pool, 2, dayNumber);
      const extra = pickSlice(
        pool.filter((d) => !ins.some((x) => x.id === d.id)),
        1,
        dayNumber
      );
      lessons = [...ins, ...extra].slice(0, 3);
    }

    return {
      dayNumber,
      weekdayLabel,
      stage,
      focusMode: isOutputDay ? '30% Output' : '70% Input',
      lessons,
    };
  });
}
