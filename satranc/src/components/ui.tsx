import { useRef, useState, type ReactNode } from 'react';
import type { Level } from '../data/types';

export const LEVEL_NAME: Record<Level, string> = { 1: 'Kolay', 2: 'Orta', 3: 'Zor' };

export function LevelBadge({ level }: { level: Level }) {
  const color = level === 1 ? 'text-accent border-accent/40' : level === 2 ? 'text-warn border-warn/40' : 'text-danger border-danger/40';
  return <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${color}`}>{LEVEL_NAME[level]}</span>;
}

export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-text/8" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

export function CopyField({ label, value }: { label: string; value: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('Kopyala');
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setMsg('Kopyalandı'); }
    catch { ref.current?.select(); setMsg('Seçildi: Ctrl+C'); }
    setTimeout(() => setMsg('Kopyala'), 2000);
  };
  return (
    <label className="flex items-center gap-2 text-xs text-muted">
      <span className="w-8 shrink-0 font-semibold">{label}</span>
      <input ref={ref} readOnly value={value} onFocus={(e) => e.target.select()} className="field min-w-0 flex-1 font-mono text-xs" data-testid={`${label.toLowerCase()}-field`} />
      <button className="btn shrink-0" onClick={copy}>{msg}</button>
    </label>
  );
}

export function MoveList({ moves, current, onSelect, maxVisible }: { moves: string[]; current: number; onSelect: (n: number) => void; maxVisible?: number }) {
  const shown = moves.slice(0, maxVisible ?? moves.length);
  if (!shown.length) return <p className="text-sm text-muted">Henüz hamle yok.</p>;
  return (
    <ol className="grid grid-cols-[2.2rem_1fr_1fr] gap-y-0.5 font-mono text-sm" data-testid="move-list">
      {shown.map((san, i) => (
        <li key={i} className="contents">
          {i % 2 === 0 && <span className="py-1 text-muted">{i / 2 + 1}.</span>}
          <button onClick={() => onSelect(i + 1)} className={`rounded px-2 py-1 text-left ${current === i + 1 ? 'bg-accent text-ink font-bold' : 'hover:bg-text/8'}`}>{san}</button>
        </li>
      ))}
    </ol>
  );
}

export function NavButtons({ index, length, onChange, onFlip }: { index: number; length: number; onChange: (n: number) => void; onFlip: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button className="btn" disabled={index === 0} onClick={() => onChange(0)} aria-label="Başa dön">⏮</button>
      <button className="btn" disabled={index === 0} onClick={() => onChange(index - 1)}>◀ Geri</button>
      <button className="btn" disabled={index >= length} onClick={() => onChange(index + 1)}>İleri ▶</button>
      <button className="btn" disabled={index >= length} onClick={() => onChange(length)} aria-label="Sona git">⏭</button>
      <button className="btn ml-auto" onClick={onFlip}>⇅ Tahtayı çevir</button>
    </div>
  );
}

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-muted">{sub}</p>}
      </div>
      {children}
    </header>
  );
}

export function BoardLayout({ board, side }: { board: ReactNode; side: ReactNode }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,auto)_minmax(0,1fr)]">
      <div className="mx-auto flex w-full min-w-0 flex-col gap-3 lg:w-[min(560px,calc(100vh-190px),52vw)] max-w-[560px] lg:min-w-[380px]">{board}</div>
      <div className="flex min-w-0 flex-col gap-4">{side}</div>
    </div>
  );
}
