import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixesToLog, markSpeaking, markWriting, parseMark, repeatedErrors, speakingPrompt, writingPrompt } from '../src/services/aiMark';
import type { ErrorLogItem } from '../src/types';

const good = {
  criteria: [
    { name: 'Task Response', band: 6, note: 'Đủ ý' }, { name: 'Coherence and Cohesion', band: 5.5, note: 'Ổn' },
    { name: 'Lexical Resource', band: 5, note: 'Lặp từ' }, { name: 'Grammatical Range and Accuracy', band: 5.5, note: 'Sai thì' },
  ],
  fixes: [{ original: 'girls reads', better: 'girls read', why: 'Chủ ngữ số nhiều', tag: 'Hòa hợp chủ vị' }, { original: 'there time', better: 'their time', why: 'Nhầm từ', tag: 'Nhãn lạ' }],
  next: 'Viết overview trước',
};
const reply = (text: unknown, status = 200) => vi.stubGlobal('fetch', vi.fn(async () => new Response(typeof text === 'string' ? text : JSON.stringify(text), { status })));
const wrap = (text: string) => ({ candidates: [{ content: { parts: [{ text }] } }] });
const ask = () => markWriting('khoa-gia', 'model-gia', 'đề');
afterEach(() => vi.unstubAllGlobals());

describe('đọc kết quả chấm', () => {
  it('đúng mẫu thì ra đủ 4 tiêu chí và band làm tròn 0.5', () => {
    const m = parseMark(JSON.stringify(good));
    expect(m.criteria).toHaveLength(4);
    expect(m.overall).toBe(5.5);
    expect(m.fixes[1].tag).toBe('Cấu trúc câu');
  });
  it('bọc trong markdown, band dạng chữ, thừa lỗi vẫn đọc được', () => {
    const m = parseMark('Đây là kết quả:\n```json\n' + JSON.stringify({ ...good, criteria: good.criteria.map((c) => ({ ...c, band: String(c.band) })), fixes: Array(6).fill(good.fixes[0]) }) + '\n```');
    expect(m.overall).toBe(5.5);
    expect(m.fixes).toHaveLength(3);
  });
  it('thiếu tiêu chí thì dùng điểm chung; không có điểm nào thì báo chấm hỏng', () => {
    expect(parseMark('{"overall": 6.2}').overall).toBe(6);
    for (const bad of ['', 'xin lỗi', '{"criteria": 5}', '{"overall": 45}', '{"overall": null}', '{hỏng', '[]']) expect(() => parseMark(bad), bad).toThrow(/press mark again/);
  });
});

describe('gọi AI hỏng thì báo câu dễ hiểu', () => {
  it('đường bình thường', async () => { reply(wrap(JSON.stringify(good))); expect((await ask()).overall).toBe(5.5); });
  it('không có key thì không gọi mạng', async () => {
    reply({});
    await expect(markWriting('  ', 'm', 'x')).rejects.toThrow(/Chưa có Gemini API key/);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('hết lượt, sai key, model lạ, máy chủ lỗi', async () => {
    reply('{}', 429); await expect(ask()).rejects.toThrow(/No free AI requests/);
    reply('{"error":{"message":"API key not valid"}}', 400); await expect(ask()).rejects.toThrow(/API key không dùng được/);
    reply('{}', 404); await expect(ask()).rejects.toThrow(/Model/);
    reply('<html>', 503); await expect(ask()).rejects.toThrow(/is busy/);
  });
  it('mất mạng', async () => { vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); })); await expect(ask()).rejects.toThrow(/Check your internet/); });
  it('trả lời rỗng hoặc bị chặn', async () => {
    reply({ promptFeedback: { blockReason: 'OTHER' } }); await expect(ask()).rejects.toThrow(/gave no answer/);
    reply('không phải json'); await expect(ask()).rejects.toThrow(/gave no answer/);
  });
  it('lỗi không bao giờ chứa key', async () => { reply('khoa-gia', 500); await ask().catch((e) => expect(e.message).not.toContain('khoa-gia')); });
});

describe('chấm nói', () => {
  it('gửi kèm bản thu đúng loại, too long thì chặn trước khi gửi', async () => {
    reply(wrap(JSON.stringify(good)));
    await markSpeaking('khoa-gia', 'm', speakingPrompt('đề'), new Blob(['abc'], { type: 'audio/webm;codecs=opus' }));
    const body = JSON.parse((vi.mocked(fetch).mock.calls[0][1] as RequestInit).body as string);
    expect(body.contents[0].parts[1].inline_data).toEqual({ mime_type: 'audio/webm', data: btoa('abc') });
    reply({});
    await expect(markSpeaking('khoa-gia', 'm', 'x', { size: 15_000_000 } as Blob)).rejects.toThrow(/too long/);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('lỗi lặp lại', () => {
  const log = (errorType: string, source: string): ErrorLogItem => ({ id: source + errorType, skill: 'Writing', errorType, source, note: '', fixStrategy: '', createdAt: '' });
  it('chỉ tính là lặp khi gặp ở hai bài khác nhau', () => {
    expect(repeatedErrors([log('Mạo từ', 'a'), log('Mạo từ', 'a'), log('Giới từ', 'a'), log('Giới từ', 'b')], 'Writing')).toEqual([{ tag: 'Giới từ', count: 2 }]);
  });
  it('mỗi lỗi AI chỉ ra thành một dòng sổ lỗi', () => {
    const items = fixesToLog(parseMark(JSON.stringify(good)), 'Writing', 'Bài A');
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ skill: 'Writing', errorType: 'Hòa hợp chủ vị', source: 'Bài A' });
  });
  it('đề gửi AI có số từ và số liệu', () => {
    const p = writingPrompt('task1', 'Q', 'one two three', 'a | 1');
    expect(p).toContain('Số từ: 3, yêu cầu tối thiểu 150');
    expect(p).toContain('a | 1');
  });
});
