import { describe, expect, it } from 'vitest';
import { IRREGULAR_VERBS as V, sayVerb, searchVerbs } from '../src/data/irregularVerbs';

const top = (q: string) => searchVerbs(q)[0]?.base;
describe('động từ bất quy tắc', () => {
  it('bảng đủ cột, xếp a đến z, không trùng', () => {
    expect(V.length).toBeGreaterThan(140);
    const bases = V.map((v) => v.base);
    expect(new Set(bases).size).toBe(V.length);
    expect(bases).toEqual([...bases].sort());
    for (const v of V) for (const s of [v.base, v.past, v.pp]) expect(s, v.base).toMatch(/^[a-z]+(\/[a-z]+)?$/);
    for (const v of V) expect(v.meaning.length, v.base).toBeGreaterThan(1);
  });
  it('gõ dạng nào cũng ra đúng từ', () => {
    expect(['went', 'gone', 'going', 'goes', 'GO '].map(top)).toEqual(['go', 'go', 'go', 'go', 'go']);
    expect(['bought', 'written', 'flies', 'getting', 'lying', 'making', 'is', 'has', 'learnt', 'seeing', 'quitting', 'beginning', 'eating'].map(top)).toEqual(['buy', 'write', 'fly', 'get', 'lie', 'make', 'be', 'have', 'learn', 'see', 'quit', 'begin', 'eat']);
    expect(searchVerbs('lay').slice(0, 2).map((v) => v.base).sort()).toEqual(['lay', 'lie']);
  });
  it('tìm bằng tiếng Việt, có dấu hoặc không', () => {
    expect(searchVerbs('đi').map((v) => v.base)).toContain('go');
    expect(searchVerbs('bán').map((v) => v.base)).toEqual(['sell']);
    expect(searchVerbs('ban').map((v) => v.base)).toEqual(expect.arrayContaining(['sell', 'shoot']));
    expect(searchVerbs('work')).toEqual([]);
    expect(searchVerbs('  ')).toHaveLength(V.length);
  });
  it('xếp nhóm và cách đọc', () => {
    const g = Object.fromEntries(V.map((v) => [v.base, v.group]));
    expect([g.cut, g.buy, g.come, g.go, g.learn, g.beat]).toEqual(['same', 'two', 'back', 'three', 'two', 'three']);
    expect(sayVerb(V.find((v) => v.base === 'read')!)).toBe('read, red, red');
    expect(sayVerb(V.find((v) => v.base === 'be')!)).toBe('be, was or were, been');
  });
});
