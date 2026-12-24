import { useSyncExternalStore } from 'react';
import { parsePackManifest, type AnyPack, type ExamPack, type ListeningPack } from './packTypes';
import { readZipBlob, readZipEntries, type ZipEntry } from './zipReader';

const DB = 'ielts-packs';
let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('packs', { keyPath: 'id' });
      req.result.createObjectStore('files');
    };
    req.onsuccess = () => {
      req.result.onversionchange = () => { req.result.close(); dbPromise = null; };
      resolve(req.result);
    };
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise;
}

const done = (tx: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
const result = <T,>(req: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

interface State { ready: boolean; all: AnyPack[]; packs: ListeningPack[]; exams: ExamPack[] }
let state: State = { ready: false, all: [], packs: [], exams: [] };
const listeners = new Set<() => void>();
let loading: Promise<void> | null = null;

async function refresh(): Promise<void> {
  let all: AnyPack[] = [];
  try {
    const db = await openDb();
    all = await result(db.transaction('packs').objectStore('packs').getAll());
  } catch {
    // Trình duyệt chặn bộ nhớ (chế độ ẩn danh): coi như chưa có gói nào.
  }
  all.sort((a, b) => a.id.localeCompare(b.id));
  state = {
    ready: true,
    all,
    packs: all.filter((p): p is ListeningPack => p.format === 'ielts-listening-pack'),
    exams: all.filter((p): p is ExamPack => p.format === 'ielts-exam-pack'),
  };
  listeners.forEach((l) => l());
}

export function useListeningPacks(): State {
  return useSyncExternalStore((cb) => {
    listeners.add(cb);
    loading ??= refresh();
    return () => listeners.delete(cb);
  }, () => state);
}

const mimeOf = (name: string) => (name.endsWith('.webp') ? 'image/webp' : name.endsWith('.json') ? 'application/json' : 'audio/mp4');
type Stored = AnyPack & { gen?: string };
/** Mỗi lần nhập là một thư mục riêng, để nhập lỗi giữa chừng không hỏng bản đang dùng. */
const folder = (packId: string, gen?: string) => (gen ? `${packId}@${gen}/` : `${packId}/`);
const range = (prefix: string) => IDBKeyRange.bound(prefix, `${prefix}\uffff`);

export async function importPack(file: Blob, onProgress?: (done: number, total: number) => void): Promise<AnyPack> {
  const entries = await readZipEntries(file);
  const manifestEntry = entries.find((e) => e.name === 'manifest.json');
  if (!manifestEntry) throw new Error('File này không phải gói học của web.');
  const manifest = parsePackManifest(JSON.parse(await (await readZipBlob(file, manifestEntry, 'application/json')).text()));
  const wanted = entries.filter((e) => e !== manifestEntry);
  const names = new Set(wanted.map((e) => e.name));
  const needed = manifest.format === 'ielts-listening-pack' ? manifest.tracks.map((t) => t.file) : (manifest.tests ?? []).flatMap((t) => t.parts.flatMap((p) => [...p.pages, ...(p.file ? [p.file] : [])]));
  if (needed.some((n) => !names.has(n))) throw new Error('Gói này thiếu file bên trong. Hãy tải lại rồi thử lại.');
  await navigator.storage?.persist?.().catch(() => false);
  const write = () => writePack(file, manifest, wanted, onProgress);
  // Hai tab cùng nhập một gói thì tab sau đợi tab trước xong.
  await (navigator.locks ? navigator.locks.request(`ielts-pack-${manifest.id}`, write) : write());
  return manifest;
}

async function writePack(file: Blob, manifest: AnyPack, wanted: ZipEntry[], onProgress?: (done: number, total: number) => void): Promise<void> {
  const db = await openDb();
  const old = await result<Stored | undefined>(db.transaction('packs').objectStore('packs').get(manifest.id));
  const gen = Date.now().toString(36);
  const target = folder(manifest.id, gen);
  try {
    // Dọn phần dở của những lần nhập đứt giữa chừng, giữ nguyên bản đang dùng.
    const sweep = db.transaction('files', 'readwrite');
    const store = sweep.objectStore('files');
    for (const key of await result(store.getAllKeys(range(`${manifest.id}@`)))) if (!old?.gen || !String(key).startsWith(folder(manifest.id, old.gen))) store.delete(key);
    await done(sweep);
    for (const [i, entry] of wanted.entries()) {
      const blob = await readZipBlob(file, entry, mimeOf(entry.name));
      const bytes = await blob.arrayBuffer();
      const tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').put(new Blob([bytes], { type: blob.type }), target + entry.name);
      await done(tx);
      onProgress?.(i + 1, wanted.length);
    }
    const tx = db.transaction(['packs', 'files'], 'readwrite');
    tx.objectStore('packs').put({ ...manifest, gen });
    if (old) tx.objectStore('files').delete(range(folder(manifest.id, old.gen)));
    await done(tx);
  } catch (err) {
    const undo = db.transaction('files', 'readwrite');
    undo.objectStore('files').delete(range(target));
    await done(undo).catch(() => undefined);
    if (err instanceof DOMException && err.name === 'QuotaExceededError') throw new Error('Máy không đủ chỗ trống cho gói này. Xóa bớt gói cũ hoặc dọn bộ nhớ rồi nhập lại.');
    throw err;
  } finally {
    await refresh();
  }
}

export async function getPackFile(packId: string, name: string): Promise<Blob | null> {
  try {
    const db = await openDb();
    const tx = db.transaction(['packs', 'files']);
    const pack = await result<Stored | undefined>(tx.objectStore('packs').get(packId));
    return (await result(tx.objectStore('files').get(folder(packId, pack?.gen) + name))) ?? null;
  } catch {
    return null;
  }
}

export async function deletePack(packId: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(['packs', 'files'], 'readwrite');
  tx.objectStore('packs').delete(packId);
  tx.objectStore('files').delete(range(folder(packId)));
  tx.objectStore('files').delete(range(`${packId}@`));
  await done(tx);
  await refresh();
}
