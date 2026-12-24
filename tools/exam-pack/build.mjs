// Đóng gói đề thi thành file .ieltspack: ảnh trang đề, audio và đáp án.
// Dùng: node tools/exam-pack/build.mjs <spec.json> <out.ieltspack>
// Đường dẫn trong spec tính từ thư mục chứa spec. Spec có đáp án sách nên phải nằm trong local-packs/.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { zipSync } from 'fflate';

const [specPath, outPath] = process.argv.slice(2);
if (!specPath || !outPath) throw new Error('Dùng: node build.mjs <spec.json> <out.ieltspack>');
const base = dirname(resolve(specPath));
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
const check = (ok, msg) => { if (!ok) throw new Error(msg); };
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);

const tmp = mkdtempSync(join(tmpdir(), 'exam-pack-'));
const files = {};
try {
  const tests = (spec.tests ?? []).map((t) => {
    for (const skill of ['Listening', 'Reading']) {
      const nums = Object.keys(t.answers[skill]).map(Number).sort((a, b) => a - b);
      check(nums.length === 40 && nums.every((n, i) => n === i + 1), `${t.id} ${skill}: cần đủ đáp án câu 1 đến 40`);
      for (const [n, list] of Object.entries(t.answers[skill])) check(Array.isArray(list) && list.length && list.every((a) => typeof a === 'string' && a.trim()), `${t.id} ${skill} câu ${n}: đáp án trống`);
      const covered = t.parts.filter((p) => p.skill === skill).flatMap((p) => Array.from({ length: p.to - p.from + 1 }, (_, i) => p.from + i));
      check(covered.length === 40 && covered.every((n, i) => n === i + 1), `${t.id} ${skill}: các phần không phủ đủ 40 câu`);
    }
    return {
      id: t.id, title: t.title, answers: t.answers, swaps: t.swaps,
      parts: t.parts.map((p) => {
        const pages = Array.from({ length: p.pages[1] - p.pages[0] + 1 }, (_, i) => {
          const n = String(p.pages[0] + i).padStart(3, '0');
          const name = `pages/${n}.webp`;
          if (!files[name]) {
            const src = join(base, spec.pagesDir, `${n}.png`);
            check(existsSync(src), `Thiếu ảnh trang ${src}`);
            const out = join(tmp, `${n}.webp`);
            ffmpeg('-i', src, '-c:v', 'libwebp', '-quality', '72', out);
            files[name] = [new Uint8Array(readFileSync(out)), { level: 0 }];
          }
          return name;
        });
        const part = { skill: p.skill, part: p.part, from: p.from, to: p.to, pages, ...(p.types ? { types: p.types } : {}) };
        if (p.skill === 'Listening') {
          const src = join(base, p.audio);
          check(existsSync(src), `Thiếu audio ${src}`);
          part.file = `audio/${t.id}-p${p.part}.m4a`;
          const out = join(tmp, `${t.id}-p${p.part}.m4a`);
          ffmpeg('-i', src, '-vn', '-ac', '1', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', out);
          files[part.file] = [new Uint8Array(readFileSync(out)), { level: 0 }];
          part.durationSec = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString().trim());
        }
        return part;
      }),
    };
  });
  const papers = spec.papers ? JSON.parse(readFileSync(join(base, spec.papers), 'utf8')) : undefined;
  check(tests.length || papers?.length, 'Gói không có đề nào');
  const manifest = { format: 'ielts-exam-pack', version: 1, id: spec.id, title: spec.title, createdAt: new Date().toISOString(), tests, papers };
  mkdirSync(dirname(resolve(outPath)), { recursive: true });
  writeFileSync(outPath, zipSync({ 'manifest.json': [new TextEncoder().encode(JSON.stringify(manifest)), { level: 9 }], ...files }));
  console.log(`${spec.title}: ${tests.length + (papers?.length ?? 0)} đề, ${Object.keys(files).length} file, ${(statSync(outPath).size / 1e6).toFixed(1)} MB`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
