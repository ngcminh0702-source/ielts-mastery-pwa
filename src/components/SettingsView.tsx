import React, { useRef, useState } from 'react';
import { STUDY_MINUTES } from '../services/weekPlan';
import { CalendarPlus, Download, RefreshCw, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchAvailableGeminiModels, RECOMMENDED_GEMINI_MODELS } from '../services/gemini';
import { downloadIcsFile, generateStudyIcs } from '../services/icsExport';
import { deletePack, useListeningPacks } from '../services/packStore';
import { PackImport } from './listening/PackImport';
import { PlacementTest } from './PlacementTest';
import { Button, Dialog } from './ui';

const field = 'mt-1 h-11 w-full rounded-lg border-2 border-line bg-surface px-3 text-base font-normal focus:border-brand focus:outline-none';
const Group: React.FC<{ title: string; note?: string; children: React.ReactNode }> = ({ title, note, children }) => (
  <section className="mt-8"><h2 className="text-xl font-bold">{title}</h2>{note && <p className="mt-1 max-w-prose text-muted">{note}</p>}<div className="mt-3 rounded-xl border border-line bg-surface">{children}</div></section>
);
const Row: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({ label, hint, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line px-4 py-3 last:border-0 sm:px-5"><div className="min-w-0 flex-1 basis-52"><p className="font-medium">{label}</p>{hint && <p className="text-sm text-muted">{hint}</p>}</div>{children}</div>
);
const Switch: React.FC<{ label: string; on: boolean; onChange: (v: boolean) => void }> = ({ label, on, onChange }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-8 w-14 shrink-0 rounded-full border-2 transition-colors ${on ? 'border-brand bg-brand' : 'border-muted bg-surface'}`}><span className={`absolute left-1 top-1 size-5 rounded-full transition-transform ${on ? 'translate-x-6 bg-on-brand' : 'bg-muted'}`} /></button>
);

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, syncStatus, lastSyncMessage, syncNow, exportBackupJson, importBackupJson, translationCache, progress } = useApp();
  const { packs, exams, all } = useListeningPacks();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ name: string; text: string } | null>(null);
  const [restoreError, setRestoreError] = useState('');
  const [models, setModels] = useState<string[]>([]);
  const [modelNote, setModelNote] = useState('');
  const [placement, setPlacement] = useState(false);

  const restore = () => {
    if (!pending) return;
    try {
      importBackupJson(pending.text);
      // Mở lại trang để mọi màn đọc dữ liệu vừa khôi phục; chờ một nhịp cho dữ liệu ghi xong.
      window.setTimeout(() => { window.location.hash = 'today'; window.location.reload(); }, 400);
    } catch (err) {
      setRestoreError(err instanceof Error ? err.message : 'Không khôi phục được file này.');
    }
    setPending(null);
  };
  const loadModels = async () => {
    setModelNote('Loading…');
    try {
      const list = await fetchAvailableGeminiModels(settings.geminiApiKey);
      setModels(list);
      setModelNote(`${list.length} models`);
    } catch (err) {
      setModelNote(err instanceof Error ? err.message : 'Không tải được danh sách model.');
    }
  };
  const modelIds = [...RECOMMENDED_GEMINI_MODELS.map((m) => ({ id: m.id, label: m.label })), ...models.filter((id) => !RECOMMENDED_GEMINI_MODELS.some((m) => m.id === id)).map((id) => ({ id, label: id }))];
  if (!modelIds.some((m) => m.id === settings.geminiModel)) modelIds.push({ id: settings.geminiModel, label: settings.geminiModel });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Settings</h1>
      {placement && <PlacementTest onClose={() => setPlacement(false)} />}
      <Group title="Study">
        <Row label="Study time per day" hint="Đổi số câu, số từ mới và số phút nghe">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Minutes per day"><Button size="sm" variant={settings.autoMinutes ? 'primary' : 'secondary'} aria-pressed={!!settings.autoMinutes} onClick={() => updateSettings({ autoMinutes: true })}>Follow the plan</Button>{STUDY_MINUTES.map((m) => <Button key={m} size="sm" variant={!settings.autoMinutes && settings.dailyMinutes === m ? 'primary' : 'secondary'} aria-pressed={!settings.autoMinutes && settings.dailyMinutes === m} onClick={() => updateSettings({ dailyMinutes: m })}>{m} min</Button>)}</div>
        </Row>
        <Row label="Placement test" hint="Khoảng 30 phút, ra tuần nên bắt đầu. Dừng giữa chừng được"><Button variant="secondary" onClick={() => setPlacement(true)}>Open the test</Button></Row>
        <Row label="Always show Vietnamese" hint="Nên tắt: phải bấm mới thấy nghĩa thì đỡ quen dịch trong đầu"><Switch label="Always show Vietnamese" on={settings.showVietnamese} onChange={(v) => updateSettings({ showVietnamese: v })} /></Row>
        <Row label="Dark mode"><Switch label="Dark mode" on={settings.darkMode} onChange={(v) => updateSettings({ darkMode: v })} /></Row>
        <Row label="Study reminder" hint="Tải file lịch rồi mở bằng Google Calendar hoặc lịch iPhone để được nhắc">
          <div className="flex items-center gap-2"><input type="time" aria-label="Study reminder" value={settings.studyReminderTime} onChange={(e) => updateSettings({ studyReminderTime: e.target.value })} className={`${field} !mt-0 !w-36`} /><Button variant="secondary" onClick={() => downloadIcsFile(generateStudyIcs(settings.studyReminderTime, progress.startDate))}><CalendarPlus className="size-4" /> Get calendar file</Button></div>
        </Row>
      </Group>

      <Group title="Backup" note="Dữ liệu học nằm trong trình duyệt này. Xóa dữ liệu trình duyệt là mất, nên tải một bản về mỗi tuần.">
        <Row label="Download a backup" hint="Tiến độ, từ vựng, sổ lỗi, điểm thi. Không kèm API key và audio"><Button variant="secondary" onClick={exportBackupJson}><Download className="size-4" /> Download</Button></Row>
        <Row label="Restore from a file" hint="Dữ liệu trong file sẽ thay dữ liệu đang có">
          <input ref={input} type="file" accept=".json,application/json" className="sr-only" tabIndex={-1} aria-label="Backup file" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; setRestoreError(''); if (f) f.text().then((text) => setPending({ name: f.name, text }), () => setRestoreError('Không đọc được file này.')); }} />
          <Button variant="secondary" onClick={() => input.current?.click()}><Upload className="size-4" /> Choose file</Button>
        </Row>
        {restoreError && <p role="alert" className="px-4 pb-3 text-pen sm:px-5">{restoreError}</p>}
      </Group>

      <Group title="Audio and test packs" note="Mỗi máy nhập một lần. File không gửi đi đâu.">
        {all.length === 0 && <Row label="No packs yet">{null}</Row>}
        {packs.map((p) => <PackLine key={p.id} id={p.id} title={p.title} detail={`Listening, ${p.tracks.length} tracks`} />)}
        {exams.map((p) => <PackLine key={p.id} id={p.id} title={p.title} detail={`${(p.tests?.length ?? 0) + (p.papers?.length ?? 0)} tests`} />)}
        {all.map((p) => p.format === 'ielts-audio-pack' && <PackLine key={p.id} id={p.id} title={p.title} detail={`Extra listening, works offline, ${p.tracks.length} tracks`} />)}
        <div className="px-4 pb-1 pt-4 sm:px-5"><PackImport label="Import packs" variant="secondary" /></div>
      </Group>

      <Group title="AI marking" note="Dùng để chấm bài viết và dịch đoạn bôi đen. Key chỉ lưu trên máy này.">
        <div className="space-y-4 p-4 sm:p-5">
          <label className="block font-medium">Gemini API key<input type="password" autoComplete="off" value={settings.geminiApiKey} onChange={(e) => updateSettings({ geminiApiKey: e.target.value })} className={field} /></label>
          <label className="block font-medium">Model<select value={settings.geminiModel} onChange={(e) => updateSettings({ geminiModel: e.target.value })} className={field}>{modelIds.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
          <div className="flex flex-wrap items-center gap-3"><Button size="sm" variant="secondary" disabled={!settings.geminiApiKey} onClick={() => void loadModels()}>Load models</Button><span aria-live="polite" className="text-sm text-muted">{modelNote}</span></div>
        </div>
      </Group>

      <Group title="Sync devices" note="Không bắt buộc. Cần một dự án Supabase đã chạy file schema.sql. Chạy thêm schema-v2.sql thì đồng bộ cả bài viết, nhật ký học và nghe thêm. Câu trả lời từng bài và file ghi âm chỉ ở máy này; đổi máy thì dùng Backup.">
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
          <label className="font-medium">Project URL<input value={settings.supabaseUrl} onChange={(e) => updateSettings({ supabaseUrl: e.target.value })} placeholder="https://xxxx.supabase.co" className={field} /></label>
          <label className="font-medium">Anon key<input type="password" autoComplete="off" value={settings.supabaseAnonKey} onChange={(e) => updateSettings({ supabaseAnonKey: e.target.value })} className={field} /></label>
          <label className="font-medium">Sync code<input value={settings.syncCode} onChange={(e) => updateSettings({ syncCode: e.target.value })} className={field} /></label>
          <div className="flex flex-wrap items-end gap-3"><Button variant="secondary" disabled={!settings.supabaseUrl || !settings.supabaseAnonKey || syncStatus === 'syncing'} onClick={() => void syncNow()}><RefreshCw className={`size-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} /> Sync now</Button></div>
          {lastSyncMessage && <p aria-live="polite" className={`text-sm sm:col-span-2 ${syncStatus === 'error' ? 'text-pen' : 'text-muted'}`}>{lastSyncMessage}</p>}
        </div>
      </Group>

      {Object.keys(translationCache).length > 0 && (
        <Group title="Saved translations"><details><summary className="flex min-h-13 items-center px-4 font-medium text-brand sm:px-5">Show {Object.keys(translationCache).length}</summary><ul className="max-h-80 divide-y divide-line overflow-y-auto border-t border-line">{Object.values(translationCache).map((c) => <li key={c.normalizedKey} className="px-4 py-2.5 sm:px-5"><p className="font-medium">{c.originalText}</p><p className="text-muted">{c.translation}</p></li>)}</ul></details></Group>
      )}

      {pending && (
        <Dialog title="Restore this backup?" onClose={() => setPending(null)}>
          <p>Dữ liệu trong {pending.name} sẽ thay tiến độ, từ vựng, sổ lỗi và điểm thi đang có trên máy này. Nếu chưa chắc, tải bản sao lưu hiện tại trước.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2"><Button variant="secondary" onClick={exportBackupJson}>Back up first</Button><Button onClick={restore}>Restore</Button></div>
        </Dialog>
      )}
    </div>
  );
};

const PackLine: React.FC<{ id: string; title: string; detail: string }> = ({ id, title, detail }) => (
  <Row label={title} hint={detail}><Button size="sm" variant="danger" onClick={() => { if (window.confirm(`Xóa ${title} khỏi trình duyệt này? File gốc và tiến độ vẫn còn.`)) void deletePack(id); }}>Delete</Button></Row>
);
