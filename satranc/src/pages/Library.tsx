import { OPENINGS } from '../data';
import { href } from '../lib/router';
import { openingStats, useStore } from '../lib/store';
import { isUnlocked, masteryLevel } from '../lib/game';
import { lineSteps } from '../lib/theory';
import { Board } from '../components/Board';
import { PageTitle, Progress } from '../components/ui';

export function Library() {
  const s = useStore();
  return (
    <>
      <PageTitle title="Açılış Kütüphanesi" sub="Bir açılış seç; fikirlerini oku, sonra tahtada hamle hamle çalış." />
      {(['w', 'b'] as const).map((side) => (
        <section key={side} className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold">
            <span className={`h-3.5 w-3.5 rounded-sm border border-muted ${side === 'w' ? 'bg-white' : 'bg-black'}`} />
            {side === 'w' ? 'Beyaz Taşlar' : 'Siyah Taşlar'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {OPENINGS.filter((o) => o.side === side).map((o) => {
              const st = openingStats(s, o.id);
              const preview = lineSteps(o.lines[0])[side === 'w' ? 4 : 5];
              return (
                <a key={o.id} href={href('acilis', o.id)} className="card flex flex-col gap-3 p-3 transition hover:-translate-y-0.5 hover:border-accent/60">
                  <div className={`pointer-events-none ${isUnlocked(s, o.id) ? '' : 'opacity-40 grayscale'}`}><Board mini fen={preview.after} orientation={side === 'w' ? 'white' : 'black'} /></div>
                  <div className="flex-1">
                    <h3 className="font-display font-semibold">{isUnlocked(s, o.id) ? '' : '🔒 '}{o.name}</h3>
                    <p className="text-xs text-muted">{o.eco} · {o.lines.length} varyant</p>
                    <p className="mt-1 text-sm text-muted">{o.tagline}</p>
                  </div>
                  <div>
                    <Progress value={st.learnedPct} label={`${o.name} öğrenme`} />
                    <p className="mt-1 text-xs text-muted">%{st.learnedPct} öğrenildi · {masteryLevel(s, o.id).name}</p>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
