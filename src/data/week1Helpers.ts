import { DuolingoExercise } from './duolingoPath';

export const fill = (
  sentenceWithBlank: string,
  acceptedAnswers: string[],
  explanation: string,
  prompt = 'Điền từ thích hợp vào chỗ trống:'
): DuolingoExercise => ({
  kind: 'fill',
  prompt,
  sentenceWithBlank,
  acceptedAnswers,
  explanation,
});

export const mcq = (
  prompt: string,
  options: string[],
  correctIndex: number,
  explanation: string
): DuolingoExercise => ({
  kind: 'mcq',
  prompt,
  options,
  correctIndex,
  explanation,
});

export const order = (
  targetSentence: string,
  explanation: string,
  prompt = 'Sắp xếp các mảnh từ thành câu hoàn chỉnh:'
): DuolingoExercise => ({
  kind: 'order',
  prompt,
  targetSentence,
  explanation,
});

export const listenMcq = (
  prompt: string,
  audioText: string,
  options: string[],
  correctIndex: number,
  explanation: string
): DuolingoExercise => ({
  kind: 'listen',
  prompt,
  audioText,
  options,
  correctIndex,
  explanation,
});

export const listenFill = (
  prompt: string,
  audioText: string,
  sentenceWithBlank: string,
  acceptedAnswers: string[],
  explanation: string
): DuolingoExercise => ({
  kind: 'listen',
  prompt,
  audioText,
  sentenceWithBlank,
  acceptedAnswers,
  explanation,
});
