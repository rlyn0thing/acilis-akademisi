import { useState } from 'react';
import { openingById } from '../data';
import { href } from '../lib/router';
import { openingStats, useStore } from '../lib/store';
import { lineSteps, moveLabel } from '../lib/theory';
import { Board } from '../components/Board';
import { BoardLayout, CopyField, LevelBadge, MoveList, NavButtons, PageTitle, Progress } from '../components/ui';
import { Library } from './Library';
import { isUnlocked, masteryLevel } from '../lib/game';
import { LockedOpening } from '../components/game';
import { useBoardKeys, useFlipKey } from '../lib/keys';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

function Info({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="card p-4">
      <h2 className="mb-2 font-display font-semibold">{title}</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
  );
}

export function OpeningPage({ id }: { id: string }) {
  const o = openingById(id);
  const s = useStore();
  const [lineIdx, setLineIdx] = useState(0);
  const [ply, setPly] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const count = o?.lines.length ?? 1;
  const len = o?.lines[lineIdx].plies.length ?? 0;
  const pick = (i: number) => { const n = (i + count) % count; setLineIdx(n); setPly((p) => Math.min(p, o!.lines[n].plies.length)); };
  useBoardKeys({
    prev: () => setPly((p) => Math.max(0, p - 1)), next: () => setPly((p) => Math.min(len, p + 1)),
    first: () => setPly(0), last: () => setPly(len), up: () => pick(lineIdx - 1), down: () => pick(lineIdx + 1),
  });
  useFlipKey(() => setFlipped((f) => !f));
  if (!o) return <Library />;
  if (!isUnlocked(s, o.id)) return <LockedOpening id={o.id} name={o.name} />;
  const line = o.lines[lineIdx];
  const steps = lineSteps(line);
  const step = ply ? steps[ply - 1] : null;
  const st = openingStats(s, o.id);
  const white = (o.side === 'w') !== flipped;

  return (
    <>
      <a href={href('acilislar')} className="text-sm text-muted hover:text-accent">← Kütüphane</a>
      <PageTitle title={o.name} sub={`${o.eco} · ${o.side === 'w' ? 'Beyaz' : 'Siyah'} taşlarla. ${o.tagline}.`}>
        <a className="btn btn-primary px-5 py-3" href={href('ogren', o.id, line.id)}>Hamle hamle öğren</a>
      </PageTitle>
      <div className="mb-5">
        <Progress value={st.learnedPct} label="Öğrenme yüzdesi" />
        <p className="mt-1 text-xs text-muted">%{st.learnedPct} öğrenildi ({st.learned}/{st.total} pozisyon) · %{st.masteryPct} ustalık · Seviye: {masteryLevel(s, o.id).name}</p>
      </div>

      <BoardLayout
        board={<>
          <Board fen={step?.after ?? START} orientation={white ? 'white' : 'black'} lastMove={step} />
          <NavButtons index={ply} length={steps.length} onChange={setPly} onFlip={() => setFlipped(!flipped)} />
          <CopyField label="FEN" value={step?.after ?? START} />
        </>}
        side={<>
          <section className="card p-4">
            <h2 className="mb-2 font-display font-semibold">Amaç</h2>
            <p className="text-sm text-muted">{o.goal}</p>
          </section>
          <section className="card p-4">
            <h2 className="mb-3 font-display font-semibold">Önemli varyantlar</h2>
            <div className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-1">
              {o.lines.map((l, i) => (
                <div key={l.id} className={`flex items-center gap-3 rounded-lg border p-2.5 ${i === lineIdx ? 'border-accent/70 bg-accent/8' : 'border-line'}`}>
                  <button className="min-w-0 flex-1 text-left" onClick={() => { setLineIdx(i); setPly(0); }}>
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      {l.name} <LevelBadge level={l.level} />
                      {s.lines[`${o.id}/${l.id}`] && <span className="text-accent" title="Tamamlandı">✓</span>}
                    </span>
                    <span className="block text-xs text-muted">{l.summary}</span>
                  </button>
                  <a className="btn" href={href('ogren', o.id, l.id)}>Çalış</a>
                </div>
              ))}
            </div>
          </section>
          <section className="card p-4">
            <h2 className="mb-2 font-display font-semibold">{line.name}: hamleler</h2>
            <MoveList moves={line.plies.map((p) => p.san)} current={ply} onSelect={setPly} />
            {step && <p className="fade mt-3 rounded-lg bg-card2 p-3 text-sm" key={ply}><b>{moveLabel(ply - 1, step.ply.san)}</b> — {step.ply.why} <span className="text-muted">{step.ply.aim}</span></p>}
          </section>
        </>}
      />

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Info title="Temel fikirler" items={o.ideas} />
        <Info title="Tipik oyun planları" items={o.plans} />
        <Info title="Avantajlar" items={o.pros} />
        <Info title="Dezavantajlar" items={o.cons} />
        <Info title="Sık yapılan hatalar" items={o.mistakes} />
        <section className="card p-4">
          <h2 className="mb-2 font-display font-semibold">Kritik hamleler</h2>
          <dl className="space-y-2 text-sm">
            {o.keyMoves.map((k) => <div key={k.san} className="flex gap-3"><dt className="w-24 shrink-0 font-mono font-bold text-accent">{k.san}</dt><dd className="text-muted">{k.text}</dd></div>)}
          </dl>
        </section>
      </div>
    </>
  );
}
