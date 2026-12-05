import { keysLeft, levelOf, levelStart, levelTitle } from '../lib/game';
import { unlockOpening, useStore } from '../lib/store';
import { play } from '../lib/sound';
import { Progress } from './ui';

export function LevelCard() {
  const s = useStore();
  const level = levelOf(s.xp);
  const from = levelStart(level), to = levelStart(level + 1);
  return (
    <section className="card p-4" data-testid="level-card">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Seviye {level} · {levelTitle(level)}</h2>
        <span className="font-display text-xl font-bold tabular-nums text-accent">{s.xp} XP</span>
      </div>
      <div className="mt-3"><Progress value={((s.xp - from) / (to - from)) * 100} label="Seviye ilerlemesi" /></div>
      <p className="mt-2 text-sm text-muted">Sonraki seviyeye {to - s.xp} XP</p>
    </section>
  );
}

export function UnlockButton({ id }: { id: string }) {
  const s = useStore();
  const keys = keysLeft(s);
  return (
    <button className="btn btn-primary" disabled={!keys} onClick={() => { unlockOpening(id); play('complete'); }}>
      {keys ? `Kilidi aç (${keys} anahtar)` : 'Anahtar için seviye atla'}
    </button>
  );
}

export function LockedOpening({ id, name }: { id: string; name: string }) {
  return (
    <div className="card mx-auto max-w-md p-6 text-center" data-testid="locked">
      <p className="text-4xl" aria-hidden>🔒</p>
      <h1 className="mt-2 font-display text-2xl font-bold">{name} henüz kilitli</h1>
      <p className="mb-4 mt-2 text-muted">Açık açılışlarda çalışıp seviye atladıkça anahtar kazanırsın. Kilit sistemini Ayarlar'dan tamamen kapatabilirsin.</p>
      <div className="flex flex-wrap justify-center gap-2"><UnlockButton id={id} /><a className="btn" href="#acilislar">Kütüphane</a><a className="btn" href="#ayarlar">Ayarlar</a></div>
    </div>
  );
}
