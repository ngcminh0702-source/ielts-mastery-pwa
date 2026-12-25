import { describe, expect, it } from 'vitest';
import { IRREGULAR_VERBS as V, sayVerb, searchVerbs } from '../src/data/irregularVerbs';

const top = (q: string) => searchVerbs(q)[0]?.base;
describe('động từ bất quy tắc', () => {
  it('bảng đủ cột, xếp a đến z, không trùng', () => {
    expect(V.length).toBeGreaterThanOrEqual(360);
    const bases = V.map((v) => v.base);
    expect(new Set(bases).size).toBe(V.length);
    expect(bases).toEqual([...bases].sort());
    for (const v of V) for (const s of [v.base, v.past, v.pp]) expect(s, v.base).toMatch(/^[a-z]+(-[a-z]+)?(\/[a-z]+(-[a-z]+)?)*$/);
    for (const v of V) expect(v.meaning.length, v.base).toBeGreaterThan(1);
  });
  it('gõ dạng nào cũng ra đúng từ', () => {
    expect(['went', 'gone', 'going', 'goes', 'GO '].map(top)).toEqual(['go', 'go', 'go', 'go', 'go']);
    expect(['bought', 'written', 'flies', 'getting', 'lying', 'making', 'is', 'has', 'learnt', 'seeing', 'quitting', 'beginning', 'eating'].map(top)).toEqual(['buy', 'write', 'fly', 'get', 'lie', 'make', 'be', 'have', 'learn', 'see', 'quit', 'begin', 'eat']);
    expect(['underlying', 'shoeing', 'overtaken', 'lipread', 'rewound', 'withheld', 'undoes'].map(top)).toEqual(['underlie', 'shoe', 'overtake', 'lip-read', 'rewind', 'withhold', 'undo']);
    expect(searchVerbs('lay').slice(0, 2).map((v) => v.base).sort()).toEqual(['lay', 'lie']);
  });
  it('tìm bằng tiếng Việt, có dấu hoặc không', () => {
    expect(searchVerbs('đi').map((v) => v.base)).toContain('go');
    expect(top('bán')).toBe('sell');
    expect(searchVerbs('bán').map((v) => v.base)).not.toContain('shoot');
    expect(searchVerbs('ban').map((v) => v.base)).toEqual(expect.arrayContaining(['sell', 'shoot']));
    expect(searchVerbs('work')).toEqual([]);
    expect(searchVerbs('  ')).toHaveLength(V.length);
  });
  it('xếp nhóm và cách đọc', () => {
    const g = Object.fromEntries(V.map((v) => [v.base, v.group]));
    expect([g.cut, g.buy, g.come, g.go, g.learn, g.beat]).toEqual(['same', 'two', 'back', 'three', 'two', 'three']);
    expect(sayVerb(V.find((v) => v.base === 'read')!)).toBe('read, red, red');
    expect(sayVerb(V.find((v) => v.base === 'reread')!)).toBe('reread, re red, re red');
    expect(sayVerb(V.find((v) => v.base === 'spread')!)).toBe('spread, spread, spread');
    expect(sayVerb(V.find((v) => v.base === 'be')!)).toBe('be, was or were, been');
  });
  it('động từ có tiền tố chia giống động từ gốc', () => {
    const by = new Map(V.map((v) => [v.base, v]));
    const bad: string[] = [];
    for (const v of V) {
      const m = /^(back|be|breast|co-|deep-|for|fore|hand|inter|mis|out|over|pre|proof|re|un|under|up|with)(.{3,})$/.exec(v.base);
      const root = m && by.get(m[2]);
      if (!m || !root) continue;
      for (const k of ['past', 'pp'] as const) for (const f of v[k].split('/')) if (!root[k].split('/').some((x) => m[1] + x === f)) bad.push(`${v.base}: ${v[k]} (${root.base}: ${root[k]})`);
    }
    expect(bad).toEqual([]);
  });
});
