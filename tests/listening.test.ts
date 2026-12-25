import { describe, expect, it } from 'vitest';
import { compareDictation } from '../src/services/dictation';
import { gistWords, isInstruction, listClips, pickDictation, trackName } from '../src/services/listening';
import { parsePackManifest, type ListeningPack, type PackSentence } from '../src/services/packTypes';
import { readZipBlob, readZipEntries } from '../src/services/zipReader';
import { zipSync, strToU8 } from 'fflate';

const missed = (a: string, b: string) => compareDictation(a, b).marks.filter((m) => m.mark === 'missed').map((m) => m.word);

describe('chép chính tả', () => {
  it('đúng hết khi chỉ khác hoa thường, dấu câu, nháy cong và số', () => {
    expect(missed("Well, it’s about ten o'clock – OK?", "well its about 10 oclock okay")).toEqual([]);
  });
  it('chỉ ra đúng từ bị sót và từ thừa', () => {
    const r = compareDictation('I would have gone to the station', 'I gone to a station');
    expect(r.marks.filter((m) => m.mark === 'missed').map((m) => m.word)).toEqual(['would', 'have', 'the']);
    expect(r.extras).toEqual(['a']);
    expect(r.heard).toBe(4);
  });
  it('sai một chữ cái vẫn tính nghe được, nhưng sót s/ed thì không', () => {
    expect(compareDictation('beautiful garden', 'beutiful garden').marks[0].mark).toBe('near');
    expect(missed('She wanted tickets', 'she want ticket')).toEqual(['wanted', 'tickets']);
  });
  it('để trống thì sót hết, không treo', () => {
    expect(compareDictation('one two three', '').heard).toBe(0);
  });
});

const sentence = (id: number, text: string): PackSentence => {
  const words = text.split(' ').map((w, i) => ({ w, s: id * 10 + i * 0.4, e: id * 10 + i * 0.4 + 0.3, p: 0.95 }));
  return { id, start: words[0].s, end: words[words.length - 1].e, text, words };
};
const track = (id: string, texts: string[]) => {
  const sentences = texts.map((t, i) => sentence(i, t));
  return { id, title: id, file: `audio/${id}.m4a`, durationSec: 60, avgProb: 0.95, sentences, clips: [{ id: `${id}-c1`, start: 0, end: 50, sentenceIds: sentences.map((s) => s.id) }] };
};
const LONG = 'and then we walked along that very long road again and again until everyone was far too tired to carry on so we all went back home';
const pack: ListeningPack = {
  format: 'ielts-listening-pack', version: 1, id: 'demo', title: 'Demo', level: 'A2', createdAt: '',
  tracks: [
    track('t001', ['The museum opens early every morning.', 'Visitors should bring comfortable shoes.', 'Lunch costs seven pounds per person.', LONG]),
    track('t002', ['Farmers planted wheat near the river.', 'Heavy storms damaged several bridges.', 'Engineers repaired them within months.', LONG]),
    track('t003', ['Now listen and answer questions 1 to 5.', 'You will hear a man.', 'Hello there.']),
  ],
};

describe('đoạn nghe', () => {
  it('bỏ đoạn chỉ có lời dặn dò', () => {
    expect(listClips(pack).map((c) => c.clip.id)).toEqual(['t001-c1', 't002-c1']);
    expect(isInstruction('Now turn to section two.')).toBe(true);
    expect(isInstruction('I turned to my friend and laughed.')).toBe(false);
  });
  it('từ bắt ý gồm một nửa có trong đoạn, một nửa không', () => {
    const ref = listClips(pack)[0];
    const words = gistWords(ref);
    const text = ref.track.sentences.map((s) => s.text.toLowerCase()).join(' ');
    expect(words).toHaveLength(8);
    for (const w of words) expect(text.includes(w.word)).toBe(w.inClip);
  });
  it('tên bài dễ đọc', () => {
    expect(['IELTS11_Test1_Section2', 'ELT_IELTS17_t4_audio3', '04', 'Unit 5'].map(trackName)).toEqual(['Test 1, part 2', 'Test 4, part 3', 'Track 4', 'Track Unit 5']);
  });
  it('chọn câu chép không quá dài, không quá 5 câu', () => {
    const many = Array.from({ length: 12 }, (_, i) => sentence(i, 'this is a short sentence'));
    expect(pickDictation([...many, sentence(13, Array(18).fill('word').join(' '))])).toHaveLength(5);
    const long = [20, 16, 25, 18].map((n, i) => sentence(i, Array(n).fill('word').join(' ')));
    expect(pickDictation(long).map((s) => s.id)).toEqual([0, 1, 3]);
  });
});

describe('đọc gói', () => {
  it('đọc được cả file nén và không nén', async () => {
    const zip = zipSync({ 'manifest.json': [strToU8(JSON.stringify(pack)), { level: 6 }], 'audio/t001.m4a': [strToU8('abc'), { level: 0 }] });
    const file = new Blob([zip as Uint8Array<ArrayBuffer>]);
    const entries = await readZipEntries(file);
    const read = async (n: string) => (await readZipBlob(file, entries.find((e) => e.name === n)!, '')).text();
    expect(parsePackManifest(JSON.parse(await read('manifest.json'))).id).toBe('demo');
    expect(await read('audio/t001.m4a')).toBe('abc');
  });
  it('báo lỗi rõ khi file hỏng hoặc sai loại', async () => {
    await expect(readZipEntries(new Blob(['không phải zip']))).rejects.toThrow('hỏng');
    const bytes = zipSync({ 'a.m4a': [new Uint8Array(500).fill(7), { level: 0 }] });
    bytes[200] = 9;
    const bad = new Blob([bytes as Uint8Array<ArrayBuffer>]);
    await expect(readZipBlob(bad, (await readZipEntries(bad))[0], '')).rejects.toThrow('hỏng');
    expect(() => parsePackManifest({ format: 'khác' })).toThrow('không phải gói');
  });
});
