import React, { useRef, useState } from 'react';
import { FolderOpen } from 'lucide-react';
import { importPack } from '../../services/packStore';
import { Button } from '../ui';

export const PackImport: React.FC<{ label?: string; variant?: 'primary' | 'secondary' }> = ({ label = 'Choose pack files', variant = 'primary' }) => {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy?: string; error?: string; ok?: string }>({});
  const onFiles = async (files: File[]) => {
    const names: string[] = [];
    try {
      for (const f of files) {
        setState({ busy: `Đang mở ${f.name}` });
        const pack = await importPack(f, (done, total) => setState({ busy: `Đang lưu ${f.name}: ${done}/${total}` }));
        names.push(pack.title);
      }
      setState({ ok: `Đã lưu ${names.join(', ')}. Lần sau mở web là có sẵn.` });
    } catch (err) {
      setState({ error: err instanceof Error && err.message ? err.message : 'Không nhập được file này.' });
    }
  };
  return (
    <div>
      <input ref={input} type="file" accept=".ieltspack,application/zip,application/octet-stream" multiple className="sr-only" tabIndex={-1} aria-label="Pack files"
        onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ''; if (files.length) void onFiles(files); }} />
      <Button variant={variant} size={variant === 'primary' ? 'lg' : 'md'} disabled={!!state.busy} onClick={() => input.current?.click()}><FolderOpen className="size-5" /> {label}</Button>
      <p aria-live="polite" className={`mt-2 min-h-5 text-sm ${state.error ? 'text-pen' : 'text-muted'}`}>{state.busy ?? state.error ?? state.ok ?? ''}</p>
    </div>
  );
};
