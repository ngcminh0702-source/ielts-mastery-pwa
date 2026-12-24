import { useSyncExternalStore } from 'react';
import { parsePackManifest, type AnyPack, type ExamPack, type ListeningPack } from './packTypes';
import { readZipBlob, readZipEntries } from './zipReader';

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

const mimeOf = (name: string) => (name.endsWith('.pdf') ? 'application/pdf' : name.endsWith('.json') ? 'application/json' : 'audio/mp4');
const fileKeys = (packId: string) => IDBKeyRange.bound(`${packId}/`, `${packId}/\uffff`);

export async function importPack(file: Blob, onProgress?: (done: number, total: number) => void): Promise<AnyPack> {
  const entries = await readZipEntries(file);
  const manifestEntry = entries.find((e) => e.name === 'manifest.json');
  if (!manifestEntry) throw new Error('File này không phải gói học của web.');
  const manifest = parsePackManifest(JSON.parse(await (await readZipBlob(file, manifestEntry, 'application/json')).text()));
  await navigator.storage?.persist?.().catch(() => false);
  const db = await openDb();
  const wanted = entries.filter((e) => e !== manifestEntry);
  try {
    // Ghi từng file rồi mới ghi mục lục: đứt giữa chừng thì gói chưa hiện ra, nhập lại là được.
    const clear = db.transaction(['packs', 'files'], 'readwrite');
    clear.objectStore('packs').delete(manifest.id);
    clear.objectStore('files').delete(fileKeys(manifest.id));
    await done(clear);
    for (const [i, entry] of wanted.entries()) {
      const blob = await readZipBlob(file, entry, mimeOf(entry.name));
      const bytes = await blob.arrayBuffer();
      const tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').put(new Blob([bytes], { type: blob.type }), `${manifest.id}/${entry.name}`);
      await done(tx);
      onProgress?.(i + 1, wanted.length);
    }
    const tx = db.transaction('packs', 'readwrite');
    tx.objectStore('packs').put(manifest);
    await done(tx);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') throw new Error('Máy không đủ chỗ trống cho gói này. Xóa bớt gói cũ hoặc dọn bộ nhớ rồi nhập lại.');
    throw err;
  } finally {
    await refresh();
  }
  return manifest;
}

export async function getPackFile(packId: string, name: string): Promise<Blob | null> {
  try {
    const db = await openDb();
    return (await result(db.transaction('files').objectStore('files').get(`${packId}/${name}`))) ?? null;
  } catch {
    return null;
  }
}

export async function deletePack(packId: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(['packs', 'files'], 'readwrite');
  tx.objectStore('packs').delete(packId);
  tx.objectStore('files').delete(fileKeys(packId));
  await done(tx);
  await refresh();
}
