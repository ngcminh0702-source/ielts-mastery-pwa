import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { loadDeck } from './deck';
import type { PlanContext } from './dayPlan';
import { loadExtra, readExtra, type ExtraData } from './extraListen';
import { CHOSEN_KEY, readClipProgress } from './listening';
import { loadOutputBank, type OutputBank } from './outputTasks';
import { useListeningPacks } from './packStore';
import { getTodayISO } from './srs';
import { useStudyLog } from './studyLog';
import { lessonForToday } from './today';

/** Gom mọi dữ liệu cần để lập kế hoạch ngày. refresh đổi thì đọc lại phần nằm trong bộ nhớ trình duyệt. */
export function usePlanContext(refresh?: unknown): PlanContext {
  const { progress, settings, srsItems, examHistory } = useApp();
  const log = useStudyLog();
  const { packs, exams } = useListeningPacks();
  const [bank, setBank] = useState<OutputBank | null>(null);
  const [extra, setExtra] = useState<ExtraData | null>(null);
  const [words, setWords] = useState<string[] | null>(null);
  useEffect(() => {
    loadOutputBank().then(setBank, () => undefined);
    loadExtra().then(setExtra, () => undefined);
    loadDeck().then((d) => setWords(d.map((x) => x.w)), () => undefined);
  }, []);
  const day = log[getTodayISO()];
  return useMemo(() => {
    const known = new Set(srsItems.map((i) => i.front.toLowerCase()));
    return {
      currentLesson: lessonForToday(progress.currentLessonDay || 1, day), minutes: settings.dailyMinutes, autoMinutes: !!settings.autoMinutes,
      srsItems, packs, exams, history: examHistory, clipProgress: readClipProgress(), chosenPack: localStorage.getItem(CHOSEN_KEY) ?? '',
      // Hôm nay đã học vài từ thì cộng lại, để con số trên màn không nhảy giữa buổi.
      deckLeft: words ? words.filter((w) => !known.has(w)).length + (day?.wordsNew ?? 0) : undefined,
      bank, extra, extraState: readExtra(), day,
    };
  }, [progress.currentLessonDay, settings.dailyMinutes, settings.autoMinutes, srsItems, packs, exams, examHistory, words, bank, extra, day, refresh]);
}
