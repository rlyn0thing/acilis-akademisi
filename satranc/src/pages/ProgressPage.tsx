import { useState } from 'react';
import { OPENINGS } from '../data';
import { href } from '../lib/router';
import { dayKey, formatTime, hardCards, openingStats, streak, totals, useStore, type State } from '../lib/store';
import { pathText } from '../lib/theory';
import { PageTitle, Progress } from '../components/ui';

function Chart({ s }: { s: State }) {
  const [sel, setSel] = useState(13);
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return { date: d, ...(s.days[dayKey(d)] ?? { correct: 0, wrong: 0, solved: 0, seconds: 0 }) };
  });
  const max = Math.max(4, Math.ceil(Math.max(...days.map((d) => d.correct + d.wrong)) / 4) * 4);
  const W = 1000, H = 220, L = 32, B = 24, T = 8;
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const step = (W - L) / 14;
  const label = (d: Date) => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  const d = days[sel];
  return (
    <section className="card p-4">
      <div className="flex flex-wrap justify-between gap-2">
        <h2 className="font-display font-semibold">Son 14 gün: oynanan hamleler</h2>
        <p className="flex gap-3 text-xs text-muted"><span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-accent" />Doğru</span><span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-danger" />Yanlış</span></p>
      </div>
      <div className="overflow-x-auto"><svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full min-w-[520px]" role="img" aria-label="Günlük doğru ve yanlış hamle grafiği">
        {[0, max / 2, max].map((v) => (
          <g key={v}><line x1={L} x2={W} y1={y(v)} y2={y(v)} stroke="var(--color-line)" /><text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-muted)">{v}</text></g>
        ))}
        {days.map((day, i) => (
          <g key={i} onClick={() => setSel(i)} onMouseEnter={() => setSel(i)} className="cursor-pointer">
            <rect x={L + i * step} y={T} width={step} height={H - T - B} fill={i === sel ? 'color-mix(in srgb, var(--color-text) 6%, transparent)' : 'transparent'} />
            <rect x={L + i * step + 7} width={step - 14} y={y(day.correct)} height={y(0) - y(day.correct)} fill="var(--color-accent)" />
            <rect x={L + i * step + 7} width={step - 14} y={y(day.correct + day.wrong)} height={y(day.correct) - y(day.correct + day.wrong)} fill="var(--color-danger)" />
            {(i % 3 === 1) && <text x={L + i * step + step / 2} y={H - 7} textAnchor="middle" fontSize="11" fill="var(--color-muted)">{label(day.date)}</text>}
          </g>
        ))}
      </svg></div>
      <p className="mt-1 text-sm text-muted">{label(d.date)}: {d.correct} doğru, {d.wrong} yanlış, {d.solved} pozisyon, {formatTime(d.seconds)}</p>
    </section>
  );
}

export function ProgressPage() {
  const s = useStore();
  const t = totals(s);
  const attempts = t.correct + t.wrong;
  const hard = hardCards(s);
  const tiles = [
    ['Doğru hamle', t.correct], ['Yanlış hamle', t.wrong], ['İsabet', attempts ? `%${Math.round((t.correct / attempts) * 100)}` : '–'],
    ['Çözülen pozisyon', t.solved], ['Günlük seri', `${streak(s)} gün`], ['Çalışma süresi', formatTime(t.seconds)],
  ];
  return (
    <>
      <PageTitle title="İlerleme" sub="Veriler bu profile özel olarak bu tarayıcıda saklanır." />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map(([label, v]) => <div key={label} className="card p-4"><p className="label">{label}</p><p className="mt-1 font-display text-2xl font-bold tabular-nums">{v}</p></div>)}
      </div>
      <div className="mt-4"><Chart s={s} /></div>
      <section className="card mt-4 overflow-x-auto p-4">
        <h2 className="mb-3 font-display font-semibold">Açılış bazında</h2>
        <div className="flex flex-col gap-4">
          {OPENINGS.map((o) => {
            const st = openingStats(s, o.id);
            return (
              <a key={o.id} href={href('acilis', o.id)} className="grid items-center gap-2 sm:grid-cols-[14rem_1fr_13rem]">
                <span className="text-sm font-semibold">{o.name}</span>
                <Progress value={st.learnedPct} label={`${o.name} öğrenme`} />
                <span className="text-xs tabular-nums text-muted">%{st.learnedPct} öğrenme · %{st.masteryPct} ustalık · {st.correct}✓ {st.wrong}✗</span>
              </a>
            );
          })}
        </div>
      </section>
      <section className="card mt-4 p-4">
        <h2 className="mb-2 font-display font-semibold">En çok zorlandığın hamleler</h2>
        {hard.length ? (
          <ul className="space-y-2 text-sm">
            {hard.map(({ card, srs }) => (
              <li key={card.id} className="flex flex-wrap justify-between gap-2 border-b border-line pb-2">
                <span className="min-w-0"><b>{card.answers[0].opening.name}</b> <span className="font-mono text-muted">{pathText(card.path) || 'Başlangıç'}</span> → <span className="font-mono text-accent">{card.answers[0].san}</span></span>
                <span className="text-muted">{srs.wrong} yanlış / {srs.correct} doğru</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted">Henüz yanlış hamle kaydı yok.</p>}
      </section>
    </>
  );
}
