import type { ExamPaper } from '../types';

/** Phải khớp với tools/listening-pack/listening_pack/pack.py. */
export interface PackWord { w: string; s: number; e: number; p: number }
export interface PackSentence { id: number; start: number; end: number; text: string; words: PackWord[] }
export interface PackClip { id: string; start: number; end: number; sentenceIds: number[] }
/** Câu hỏi nghe hiểu của một bài. sentence là câu thoại chứa đáp án. */
export interface PackQuestion { kind: 'choice' | 'gap'; q: string; options?: string[]; answer: string; accepted?: string[]; sentence: number; vi: string }
export interface PackTrack { id: string; title: string; file: string; durationSec: number; avgProb: number; sentences: PackSentence[]; clips: PackClip[]; questions?: PackQuestion[] }
export interface ListeningPack {
  format: 'ielts-listening-pack';
  version: 1;
  id: string;
  title: string;
  level: string;
  createdAt: string;
  tracks: PackTrack[];
}

/** pages là tên các ảnh trang đề trong gói, theo thứ tự đọc. */
export interface ExamPackPart { skill: 'Listening' | 'Reading'; part: number; file?: string; durationSec?: number; from: number; to: number; pages: string[];
  /** Dạng câu theo khoảng, ví dụ {"1-6": "tfng"}. Gói cũ không có. */
  types?: Record<string, string> }
export interface ExamPackTest {
  id: string;
  title: string;
  parts: ExamPackPart[];
  /** Mỗi câu là danh sách cách viết được chấp nhận. */
  answers: { Listening: Record<string, string[]>; Reading: Record<string, string[]> };
  /** Nhóm câu mà đáp án viết theo thứ tự nào cũng được. */
  swaps?: { Listening?: number[][]; Reading?: number[][] };
}
export interface ExamPack {
  format: 'ielts-exam-pack';
  version: 1;
  id: string;
  title: string;
  createdAt: string;
  tests: ExamPackTest[];
  /** Đề đã gõ sẵn thành chữ, chạy bằng khung đề luyện trong web. */
  papers?: ExamPaper[];
}
/** Chỉ có tiếng, dùng khi trang nghe thêm không mở được. */
export interface AudioPack { format: 'ielts-audio-pack'; version: 1; id: string; title: string; createdAt: string; tracks: { id: string; file: string }[] }
export type AnyPack = ListeningPack | ExamPack | AudioPack;

export function parsePackManifest(value: unknown): AnyPack {
  const m = value as (Partial<Omit<ListeningPack, 'format'>> & Partial<Omit<ExamPack, 'format'>> & { format?: string }) | null;
  if (!m || typeof m !== 'object') throw new Error('File này không phải gói học.');
  if (!['ielts-listening-pack', 'ielts-exam-pack', 'ielts-audio-pack'].includes(m.format ?? '')) throw new Error('File này không phải gói học của web.');
  if (m.version !== 1) throw new Error('Gói này được tạo bởi phiên bản mới hơn. Hãy tải lại trang rồi nhập lại.');
  if (typeof m.id !== 'string' || typeof m.title !== 'string') throw new Error('Gói thiếu tên hoặc mã.');
  const list = m.format !== 'ielts-exam-pack' ? m.tracks : [...(m.tests ?? []), ...(m.papers ?? [])];
  if (!Array.isArray(list) || list.length === 0) throw new Error('Gói này không có nội dung.');
  return value as AnyPack;
}
