import { inflateSync } from 'fflate';

export interface ZipEntry { name: string; method: number; crc: number; compressedSize: number; headerOffset: number }

const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;
const broken = () => new Error('File gói bị hỏng hoặc chưa tải xong. Hãy tải lại file rồi thử lại.');

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

async function view(blob: Blob, start: number, end: number): Promise<DataView> {
  return new DataView(await blob.slice(Math.max(0, start), end).arrayBuffer());
}

/** Chỉ đọc mục lục ở cuối file, nên gói vài trăm MB vẫn mở được trên điện thoại. */
export async function readZipEntries(file: Blob): Promise<ZipEntry[]> {
  const tailStart = Math.max(0, file.size - 65_557);
  const tail = await view(file, tailStart, file.size);
  let at = tail.byteLength - 22;
  while (at >= 0 && tail.getUint32(at, true) !== EOCD) at--;
  if (at < 0) throw broken();
  const count = tail.getUint16(at + 10, true);
  const size = tail.getUint32(at + 12, true);
  const offset = tail.getUint32(at + 16, true);
  if (offset + size > file.size) throw broken();
  const dir = await view(file, offset, offset + size);
  const decoder = new TextDecoder();
  const out: ZipEntry[] = [];
  let p = 0;
  for (let i = 0; i < count; i++) {
    if (p + 46 > dir.byteLength || dir.getUint32(p, true) !== CENTRAL) throw broken();
    const nameLen = dir.getUint16(p + 28, true);
    out.push({
      method: dir.getUint16(p + 10, true),
      crc: dir.getUint32(p + 16, true),
      compressedSize: dir.getUint32(p + 20, true),
      headerOffset: dir.getUint32(p + 42, true),
      name: decoder.decode(new Uint8Array(dir.buffer, p + 46, nameLen)),
    });
    p += 46 + nameLen + dir.getUint16(p + 30, true) + dir.getUint16(p + 32, true);
  }
  return out;
}

export async function readZipBlob(file: Blob, entry: ZipEntry, type: string): Promise<Blob> {
  const head = await view(file, entry.headerOffset, entry.headerOffset + 30);
  if (head.byteLength < 30 || head.getUint32(0, true) !== LOCAL) throw broken();
  const start = entry.headerOffset + 30 + head.getUint16(26, true) + head.getUint16(28, true);
  const end = start + entry.compressedSize;
  if (end > file.size) throw broken();
  if (entry.method !== 0 && entry.method !== 8) throw broken();
  const raw = new Uint8Array(await file.slice(start, end).arrayBuffer());
  let bytes: Uint8Array;
  try { bytes = entry.method === 8 ? inflateSync(raw) : raw; } catch { throw broken(); }
  // Tải đứt hoặc chép lỗi giữa file thì mã kiểm tra không khớp.
  if (crc32(bytes) !== entry.crc) throw broken();
  return new Blob([bytes as Uint8Array<ArrayBuffer>], { type });
}
