import type { DuolingoExercise, LessonSection } from './duolingoPath';
import { BRIDGE_READING, type ReadingDay } from './bridgeReading';
import { EXTRA_TENSES } from './extraTenses';
import { MOCK_WEEKS } from '../services/weekPlan';
import { fill, listenFill, listenMcq, mcq, order } from './week1Helpers';
import raw from './plusDays.json';

type Item = [string, ...unknown[]];
interface PlusDay {
  reading: { title: string; paragraphs: string[]; glossary: [string, string][]; items: Item[] };
  listening: Item[];
  language: Item[];
  tips: { language: string | null };
}
const DAYS = raw as unknown as Record<string, PlusDay>;
const TF = ['TRUE', 'FALSE', 'NOT GIVEN'];

const read = (i: Item): DuolingoExercise => {
  if (i[0] === 'tf') return mcq(i[1] as string, TF, TF.indexOf(i[2] as string), i[3] as string);
  if (i[0] === 'mc') return mcq(i[1] as string, i[2] as string[], i[3] as number, i[4] as string);
  if (i[0] === 'gap') return fill(i[1] as string, i[2] as string[], i[3] as string);
  return { ...order(i[1] as string, `Cấu trúc: ${i[2]}.`), ...(i[3] ? { acceptedAnswers: i[3] as string[] } : {}) };
};
const listen = (i: Item): DuolingoExercise =>
  i[0] === 'mc' ? listenMcq(i[1] as string, i[2] as string, i[3] as string[], i[4] as number, i[5] as string) : listenFill('Nghe rồi điền vào chỗ trống:', i[2] as string, i[1] as string, i[3] as string[], i[4] as string);

const reading = (id: string, d: PlusDay): LessonSection => ({
  id: `plus-${id}-r`, sectionLabel: 'BÀI ĐỌC MỚI', skill: 'Reading',
  logicTips: ['Đọc câu hỏi trước, gạch từ khóa, rồi tìm câu nói cùng ý trong bài. Bài gần như luôn dùng từ khác với câu hỏi.'],
  readingPassage: { title: d.reading.title, paragraphs: d.reading.paragraphs, glossary: d.reading.glossary.map(([term, meaning]) => ({ term, meaning })) },
  exercises: d.reading.items.map(read),
});
/** Bài đọc tuần 7 đến 16: nói trước độ dài và số phút, để quen dần với việc đọc có giờ. */
const bridge = (id: string, d: ReadingDay): LessonSection => {
  const words = d.paragraphs.join(' ').split(/\s+/).length;
  return {
    id: `plus-${id}-r`, sectionLabel: 'BÀI ĐỌC MỚI', skill: 'Reading',
    logicTips: [`Bài dài khoảng ${Math.round(words / 10) * 10} từ, thử đọc và trả lời trong ${Math.round(words / 90 + d.items.length * 0.6)} phút.`, 'Đọc câu đầu của từng đoạn để biết đoạn nói gì, rồi mới đọc câu hỏi và quay lại tìm. Gặp từ lạ thì đoán theo câu, đừng dừng lại dịch.'],
    readingPassage: { title: d.title, paragraphs: d.paragraphs, glossary: d.glossary.map(([term, meaning]) => ({ term, meaning })) },
    exercises: d.items.map((i) => read(i as unknown as Item)),
  };
};
const tense = (id: string): LessonSection => ({
  id: `plus-${id}-g`, sectionLabel: 'THÌ BỔ SUNG', skill: 'Grammar', logicTips: [], theoryCard: EXTRA_TENSES[id].card, exercises: EXTRA_TENSES[id].items.map((i) => read(i as Item)),
});
const listening = (id: string, d: PlusDay): LessonSection => ({
  id: `plus-${id}-l`, sectionLabel: 'NGHE CÓ BẪY', skill: 'Listening',
  logicTips: ['Người nói hay nêu một đáp án rồi đổi ý. Nghe hết câu mới chốt.'], exercises: d.listening.map(listen),
});
const language = (id: string, d: PlusDay): LessonSection => ({
  id: `plus-${id}-g`, sectionLabel: 'NGỮ PHÁP DÙNG TRONG BÀI', skill: 'Grammar', logicTips: d.tips.language ? [d.tips.language] : [], exercises: d.language.map(read),
});

/** Tuần 1, 2 bổ sung ba thì còn thiếu, tuần 7 đến 16 có bài đọc dài dần. Tuần 17 đến 36 học câu vào ngày 1, 3, 5. Tuần thi thử thì ngày 5 làm bài Viết, nên phần của ngày 5 chia sang ngày 1 và 3. */
export function plusSections(lessonNumber: number): LessonSection[] {
  const week = Math.ceil(lessonNumber / 7);
  const day = ((lessonNumber - 1) % 7) + 1;
  const id = `${week}-${day}`;
  if (EXTRA_TENSES[id]) return [tense(id)];
  if (BRIDGE_READING[id]) return [bridge(id, BRIDGE_READING[id])];
  const own = DAYS[id];
  if (!own) return [];
  const mock = MOCK_WEEKS.includes(week);
  if (mock && day === 5) return [];
  const spare = mock ? DAYS[`${week}-5`] : null;
  const out = [reading(id, own), listening(id, own), language(id, own)];
  if (spare && day === 1) out.push(reading(`${week}-5`, spare));
  if (spare && day === 3) out.push(listening(`${week}-5`, spare), language(`${week}-5`, spare));
  return out;
}
