// Soát gói thật trên máy: LOCAL_PACKS=1 npx vitest run tests/packs.check.ts
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { strFromU8, unzipSync } from 'fflate';
import { gradePart } from '../src/services/examGrade';
import { questionTypes } from '../src/services/examTypes';
import { clipSentences, gistWords, listClips, pickDictation } from '../src/services/listening';
import { parsePackManifest, type ListeningPack } from '../src/services/packTypes';

const dir = 'local-packs/out';
for (const f of process.env.LOCAL_PACKS && existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith('.ieltspack')) : []) {
  it(f, () => {
    const m = parsePackManifest(JSON.parse(strFromU8(unzipSync(readFileSync(`${dir}/${f}`), { filter: (x) => x.name === 'manifest.json' })['manifest.json'])));
    if (m.format !== 'ielts-listening-pack') {
      // Nộp đúng đáp án trong gói thì mọi đề phải được 40/40, và câu nào cũng có dạng câu.
      for (const t of m.tests ?? []) for (const skill of ['Listening', 'Reading'] as const) {
        const answers = Object.fromEntries(Object.entries(t.answers[skill]).map(([n, a]) => [n, a[0]]));
        const right = gradePart(t, skill, 1, 40, answers).right;
        expect(Object.entries(right).filter(([, ok]) => !ok).map(([n]) => n), `${t.id} ${skill}`).toEqual([]);
        expect(t.parts.filter((p) => p.skill === skill).flatMap((p) => Object.entries(questionTypes(t, p))).filter(([, type]) => type === 'other').map(([n]) => n), `${t.id} ${skill} thiếu dạng`).toEqual([]);
      }
      return;
    }
    const clips = listClips(m as ListeningPack);
    const total = m.tracks.reduce((a, t) => a + t.clips.length, 0);
    console.log(`${f}: ${clips.length}/${total} đoạn dùng được`);
    for (const c of clips.slice(0, 3)) console.log(c.key, '|', pickDictation(clipSentences(c.track, c.clip)).map((s) => s.text).join(' / '), '|', gistWords(c).map((w) => (w.inClip ? '+' : '-') + w.word).join(' '));
    expect(clips.length).toBeGreaterThan(0);
    for (const c of clips) expect(pickDictation(clipSentences(c.track, c.clip)).length, c.key).toBeGreaterThan(0);
  });
}
it('không có gói trên máy thì bỏ qua', () => { expect(true).toBe(true); });
