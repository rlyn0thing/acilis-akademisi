import { OPENINGS, openingById } from '../data';
import { href } from '../lib/router';
import { dayKey, dueCards, formatTime, openingStats, setGoal, streak, totals, useStore } from '../lib/store';
import { Board } from '../components/Board';
import { Progress } from '../components/ui';
import { lineSteps } from '../lib/theory';
import { LevelCard } from '../components/game';
import { currentUser, useRegistry } from '../lib/users';
import { DailyTasks } from './Achievements';

export function Home() {
  const s = useStore();
  const user = currentUser(useRegistry());
  const t = totals(s);
  const today = s.days[dayKey()]?.correct ?? 0;
  const started = OPENINGS.filter((o) => o.lines.some((l) => s.lines[`${o.id}/${l.id}`])).length;
  const due = dueCards(s).length;
  const hero = lineSteps(openingById('italian')!.lines[0])[4];
  const stats = [
    ['Öğrenilen açılış', `${started} / ${OPENINGS.length}`, 'En az bir varyantı tamamlanan'],
    ['Toplam çalışma', formatTime(t.seconds), `${t.solved} pozisyon çözüldü`],
    ['Açılış ustalığı', `%${t.masteryPct}`, 'Tüm teori pozisyonlarında'],
    ['Çalışma serisi', `${streak(s)} gün`, due ? `${due} tekrar bekliyor` : 'Bekleyen tekrar yok'],
  ];
  return (
    <div className="flex flex-col gap-6">
      <section className="card grid items-center gap-6 overflow-hidden p-5 sm:p-8 md:grid-cols-[1fr_260px]">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Hoş geldin, {user?.name}. Açılışını hamle hamle öğren.</h1>
          <p className="mt-3 max-w-xl text-muted">
            {OPENINGS.length} açılış, {OPENINGS.reduce((a, o) => a + o.lines.length, 0)} teorik varyant. Her hamlenin nedenini gör, tahtada kendin oyna, zorlandıklarını tekrar et.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a className="btn btn-primary px-5 py-3 text-base" href={href('gunluk')}>Günlük antrenmana başla</a>
            <a className="btn px-5 py-3 text-base" href={href('acilislar')}>Açılışları incele</a>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[260px]"><Board mini fen={hero.after} lastMove={hero} /></div>
      </section>

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold">Günlük çalışma hedefi</h2>
            <p className="text-sm text-muted" data-testid="goal-text">
              {today >= s.goal ? `Hedef tamamlandı: bugün ${today} doğru hamle.` : `Bugün ${today} / ${s.goal} doğru hamle`}
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm text-muted">Hedef
            <select className="field" value={s.goal} onChange={(e) => setGoal(Number(e.target.value))}>
              {[10, 20, 30, 50, 100].map((n) => <option key={n} value={n}>{n} hamle</option>)}
            </select>
          </label>
        </div>
        <div className="mt-3"><Progress value={(today / s.goal) * 100} label="Günlük hedef" /></div>
      </section>

      <div className="grid items-start gap-4 md:grid-cols-2"><LevelCard /><DailyTasks /></div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, note]) => (
          <div key={label} className="card p-4">
            <p className="label">{label}</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{value}</p>
            <p className="mt-1 text-xs text-muted">{note}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-semibold">Son çalışılan açılışlar</h2>
        {s.recent.length === 0 ? (
          <div className="card p-5 text-muted">
            Henüz çalışma yok. <a className="text-accent underline" href={href('ogren', 'italian', 'piano')}>İtalyan Açılışı ile başla</a>.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {s.recent.map((r) => {
              const o = openingById(r.openingId);
              const l = o?.lines.find((x) => x.id === r.lineId);
              if (!o || !l) return null;
              const st = openingStats(s, o.id);
              return (
                <a key={`${o.id}/${l.id}`} href={href('ogren', o.id, l.id)} className="card p-4 transition-colors hover:border-accent/60">
                  <p className="font-semibold">{o.name}</p>
                  <p className="mb-3 text-sm text-muted">{l.name} · {new Date(r.at).toLocaleDateString('tr-TR')}</p>
                  <Progress value={st.learnedPct} label={`${o.name} öğrenme`} />
                  <p className="mt-1 text-xs text-muted">%{st.learnedPct} öğrenildi</p>
                </a>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
