import { OPENINGS } from '../data';
import { href } from '../lib/router';
import { dayKey, streak, useStore } from '../lib/store';
import { BADGES, bestStreak, dailyTasks, isUnlocked, keysLeft, masteryLevel, TASK_XP } from '../lib/game';
import { PageTitle, Progress } from '../components/ui';
import { LevelCard, UnlockButton } from '../components/game';

export function DailyTasks() {
  const s = useStore();
  return (
    <section className="card p-4">
      <h2 className="mb-3 font-display font-semibold">Günlük görevler</h2>
      <ul className="space-y-3">
        {dailyTasks(s, s.days[dayKey()]).map((t) => {
          const done = t.value >= t.target;
          return (
            <li key={t.id}>
              <div className="mb-1 flex justify-between gap-3 text-sm">
                <span className={done ? 'text-accent' : ''}>{done ? '✓ ' : ''}{t.name}</span>
                <span className="shrink-0 tabular-nums text-muted">{Math.min(t.value, t.target)}/{t.target} · {TASK_XP} XP</span>
              </div>
              <Progress value={(t.value / t.target) * 100} label={t.name} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Achievements() {
  const s = useStore();
  const earned = BADGES.filter((b) => s.badges[b.id]).length;
  return (
    <>
      <PageTitle title="Başarılar" sub={`Günlük seri ${streak(s)} gün, en iyi seri ${bestStreak(s)} gün.`} />
      <div className="grid gap-4 md:grid-cols-2"><LevelCard /><DailyTasks /></div>
      <h2 className="mb-3 mt-6 font-display text-lg font-semibold">Rozetler ({earned}/{BADGES.length})</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {BADGES.map((b) => {
          const [v, target] = b.progress(s);
          const got = !!s.badges[b.id];
          return (
            <div key={b.id} className={`card p-4 ${got ? 'border-accent/60' : ''}`}>
              <span className={`text-3xl ${got ? 'text-accent' : 'text-muted opacity-50'}`} aria-hidden>{b.icon}</span>
              <p className="mt-1 font-semibold">{b.name}</p>
              <p className="mb-2 text-xs text-muted">{b.text}</p>
              {got ? <p className="text-xs text-accent">Kazanıldı · {new Date(s.badges[b.id]).toLocaleDateString('tr-TR')}</p>
                : <><Progress value={(v / target) * 100} label={b.name} /><p className="mt-1 text-xs tabular-nums text-muted">{Math.min(v, target)}/{target}</p></>}
            </div>
          );
        })}
      </div>
      <h2 className="mb-1 mt-6 font-display text-lg font-semibold">Açılış ustalık seviyeleri</h2>
      {s.prefs.locks && <p className="mb-3 text-sm text-muted">Her seviye atlayışta bir anahtar kazanırsın. Kullanılabilir anahtar: {keysLeft(s)}.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {OPENINGS.map((o) => {
          const open = isUnlocked(s, o.id);
          const m = masteryLevel(s, o.id);
          return (
            <div key={o.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <a href={href('acilis', o.id)} className="font-semibold hover:text-accent">{o.name}</a>
                <p className="text-sm text-muted">{open ? <><span className="text-accent" aria-label={`${m.level}/4`}>{'★'.repeat(m.level)}{'☆'.repeat(4 - m.level)}</span> {m.name} · Sıradaki: {m.next}</> : '🔒 Kilitli'}</p>
              </div>
              {!open && <UnlockButton id={o.id} />}
            </div>
          );
        })}
      </div>
    </>
  );
}
