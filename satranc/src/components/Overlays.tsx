import { useEffect, useRef, type ReactNode } from 'react';
import { dismissNotice, useNotices } from '../lib/store';

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('keydown', esc); before?.focus(); };
  }, []);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="card fade max-h-full w-full max-w-md overflow-y-auto p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <button ref={close} className="btn" onClick={onClose} aria-label="Kapat">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const SHORTCUTS = [
  ['←', 'Önceki hamle'], ['→', 'Sonraki hamle'], ['Home', 'İlk pozisyon'], ['End', 'Son pozisyon'],
  ['↑ / ↓', 'Önceki / sonraki varyant (analiz tahtasında: son hamlenin teorik alternatifleri)'],
  ['F', 'Tahtayı çevir'], ['?', 'Bu pencereyi aç'], ['Esc', 'Pencereyi kapat'],
];

export function ShortcutHelp({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="Klavye kısayolları" onClose={onClose}>
      <dl className="space-y-2 text-sm">
        {SHORTCUTS.map(([k, v]) => <div key={k} className="flex items-start gap-3"><dt className="w-16 shrink-0"><kbd className="rounded border border-line bg-card2 px-2 py-0.5 font-mono">{k}</kbd></dt><dd className="text-muted">{v}</dd></div>)}
      </dl>
      <p className="mt-3 text-xs text-muted">Bir metin alanında veya listede yazarken kısayollar devre dışıdır.</p>
    </Dialog>
  );
}

export function Toasts() {
  const notices = useNotices();
  return (
    <div className="pointer-events-none fixed bottom-[env(safe-area-inset-bottom,0px)] right-0 z-40 flex w-full max-w-xs flex-col gap-2 p-3" aria-live="polite">
      {notices.map((n) => (
        <button key={n.id} onClick={() => dismissNotice(n.id)} className="card fade pointer-events-auto flex items-center gap-3 border-accent/50 p-3 text-left shadow-lg" data-testid="toast">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent/15 text-xl text-accent">{n.icon}</span>
          <span className="min-w-0"><span className="block text-sm font-semibold">{n.title}</span><span className="block text-xs text-muted">{n.text}</span></span>
        </button>
      ))}
    </div>
  );
}
