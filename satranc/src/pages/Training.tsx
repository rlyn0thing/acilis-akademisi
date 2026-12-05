import { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { OPENINGS, openingById } from '../data';
import type { Level } from '../data/types';
import { href } from '../lib/router';
import { dailyQueue, dueCards, recordMove, recordSolved, useStore, useStudyTimer } from '../lib/store';
import { isUnlocked } from '../lib/game';
import { play } from '../lib/sound';
import { useBoardKeys, useFlipKey } from '../lib/keys';
import { ALL_CARDS, pathText, type Card } from '../lib/theory';
import { explainWrong, type Feedback } from '../lib/explain';
import { Board, type BoardMove } from '../components/Board';
import { BoardLayout, CopyField, LevelBadge, LEVEL_NAME, NavButtons, PageTitle, Progress } from '../components/ui';
import { FeedbackBox } from './Learn';

const POINTS: Record<Level, number> = { 1: 10, 2: 15, 3: 25 };

function shuffle<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Test, tekrar ve günlük antrenmanın ortak soru akışı */
function Session({ cards, difficulty, requeue, onExit }: { cards: Card[]; difficulty: Level; requeue: boolean; onExit: () => void }) {
  const [queue, setQueue] = useState(cards);
  const [pos, setPos] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [solved, setSolved] = useState<{ san: string; fen: string; from: string; to: string; points: number; shown: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const [hint, setHint] = useState(false);
  const [score, setScore] = useState({ points: 0, right: 0, wrong: 0 });
  const [attempt, setAttempt] = useState(0);
  const [flipped, setFlipped] = useState(false);
  /** null: soru pozisyonu; sayı: hamle geçmişinde geriye bakılıyor */
  const [view, setView] = useState<number | null>(null);
  useStudyTimer();
  const card = queue[pos];

  // Pozisyona götüren hamle geçmişi (çözüldüyse çözüm de eklenir)
  const history = card ? (() => {
    const g = new Chess();
    const list = [{ fen: g.fen(), last: null as { from: string; to: string } | null }];
    for (const san of [...card.path, ...(solved ? [solved.san] : [])]) { const m = g.move(san); list.push({ fen: g.fen(), last: { from: m.from, to: m.to } }); }
    return list;
  })() : [];
  const end = Math.max(0, history.length - 1);
  const at = view ?? end;
  const show = (n: number) => { const i = Math.max(0, Math.min(end, n)); setView(i === end ? null : i); };
  useBoardKeys(card ? { prev: () => show(at - 1), next: () => show(at + 1), first: () => show(0), last: () => show(end) } : {});
  useFlipKey(() => setFlipped((f) => !f));
  useEffect(() => { if (!card) play('complete'); }, [!card]);

  if (!card) {
    const total = score.right + score.wrong;
    return (
      <div className="card fade mx-auto max-w-lg p-6 text-center" data-testid="summary">
        <h2 className="font-display text-2xl font-bold">Oturum tamamlandı</h2>
        <p className="mt-3 font-display text-4xl font-bold text-accent">{score.points} XP</p>
        <p className="mt-2 text-muted">{total} sorunun {score.right} tanesini ilk denemede bildin.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button className="btn btn-primary" onClick={onExit}>Yeni oturum</button>
          <a className="btn" href={href('ilerleme')}>İlerlemeni gör</a>
        </div>
      </div>
    );
  }

  const opening = openingById(card.openingId)!;
  const answers = [...new Set(card.answers.map((a) => a.san))];
  const main = card.answers[0];
  const turnWhite = card.fen.split(' ')[1] === 'w';
  const target = new Chess(card.fen).move(main.san);

  function finish(san: string, points: number, shown: boolean) {
    const g = new Chess(card.fen);
    const mv = g.move(san);
    setSolved({ san, fen: g.fen(), from: mv.from, to: mv.to, points, shown });
    setView(null);
    setFeedback(null);
  }

  function fail() {
    if (failed) return;
    setFailed(true);
    recordMove(card.id, false);
    setScore((s) => ({ ...s, wrong: s.wrong + 1 }));
    // Zorlanılan soru aynı oturumda tekrar sorulur
    if (requeue && queue.indexOf(card, pos + 1) === -1) {
      setQueue((q) => { const n = [...q]; n.splice(Math.min(pos + 4, n.length), 0, card); return n; });
    }
  }

  function onMove(m: BoardMove) {
    const san = new Chess(card.fen).move(m).san;
    if (answers.includes(san)) {
      const points = failed ? 0 : hint ? Math.ceil(POINTS[difficulty] / 2) : POINTS[difficulty];
      if (!failed) {
        recordMove(card.id, true, !hint);
        setScore((s) => ({ ...s, right: s.right + 1, points: s.points + points }));
      }
      recordSolved(points, !failed && !hint);
      play('correct', 170);
      finish(san, points, false);
    } else {
      const f = explainWrong(card.fen, san, card.answers.map((a) => a.ply));
      setFeedback(f);
      setAttempt((a) => a + 1);
      play(f.kind === 'wrong' ? 'wrong' : 'ui');
      if (f.kind === 'wrong') fail();
    }
  }

  const next = () => { setPos(pos + 1); setSolved(null); setFeedback(null); setFailed(false); setHint(false); setFlipped(false); setView(null); };
  const answer = solved ? card.answers.find((a) => a.san === solved.san)! : null;

  return (
    <>
      <div className="mb-4">
        <div className="mb-1 flex flex-wrap justify-between gap-2 text-sm text-muted">
          <span>Soru {pos + 1} / {queue.length}</span>
          <span data-testid="score">{score.points} XP · {score.right} doğru · {score.wrong} yanlış</span>
        </div>
        <Progress value={(pos / queue.length) * 100} label="Oturum ilerlemesi" />
      </div>
      <BoardLayout
        board={<>
          <Board key={`${pos}-${attempt}`} fen={history[at].fen} orientation={turnWhite !== flipped ? 'white' : 'black'}
            onMove={solved || view !== null ? undefined : onMove} lastMove={history[at].last}
            hintSquare={hint && !solved && view === null ? target.from : null}
            flash={solved && !solved.shown ? 'ok' : feedback?.kind === 'wrong' ? 'bad' : null}
            badge={solved && !solved.shown && view === null ? solved.to : null} />
          <NavButtons index={at} length={end} onChange={show} onFlip={() => setFlipped(!flipped)} />
          <button className="btn self-end" onClick={onExit}>Oturumu bitir</button>
          <CopyField label="FEN" value={history[at].fen} />
        </>}
        side={<>
          <section className="card p-4" data-testid="question" data-card={card.id} data-answer={main.san}>
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-display text-lg font-bold">{opening.name}</span><LevelBadge level={card.level} />
            </p>
            {difficulty === 1 && <p className="text-sm text-muted">{main.line.name}</p>}
            <p className="mt-2">{turnWhite ? 'Beyaz' : 'Siyah'} oynar. Teorideki doğru hamleyi bul.</p>
            {card.path.length > 0 && difficulty < 3 && <p className="mt-2 font-mono text-sm text-muted">{pathText(card.path)}</p>}
            {!solved && (
              <div className="mt-3 flex flex-wrap gap-2">
                {difficulty < 3 && <button className="btn" disabled={hint} onClick={() => setHint(true)}>İpucu (yarı XP)</button>}
                <button className="btn" onClick={() => { fail(); finish(main.san, 0, true); }}>Cevabı göster</button>
              </div>
            )}
            {hint && !solved && <p className="mt-2 text-sm text-muted">İşaretli taşı oynat. {main.ply.aim}</p>}
          </section>
          {feedback && <FeedbackBox f={feedback} />}
          {solved && answer && (
            <section className="card fade border-accent/60 p-4" data-testid="solution">
              <p className="font-display text-lg font-bold">
                {solved.shown ? `Doğru hamle: ${solved.san}` : `Doğru: ${solved.san}`}
                {solved.points > 0 && <span className="ml-2 text-accent">+{solved.points}</span>}
              </p>
              <p className="mt-1 text-sm">{answer.ply.why}</p>
              <p className="mt-1 text-sm text-muted">{answer.ply.aim}</p>
              <p className="mt-1 text-xs text-muted">Varyant: {answer.line.name}{answers.length > 1 && ` · Diğer teorik seçenekler: ${answers.filter((a) => a !== solved.san).join(', ')}`}</p>
              <button className="btn btn-primary mt-3" onClick={next} autoFocus>{pos + 1 < queue.length ? 'Sonraki soru' : 'Sonucu gör'}</button>
            </section>
          )}
        </>}
      />
    </>
  );
}

const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button className={`btn ${on ? 'border-accent bg-accent/15 text-accent' : ''}`} aria-pressed={on} onClick={onClick}>{children}</button>
);

const DIFFICULTY: Record<Level, string> = {
  1: 'Temel varyantlar. Varyant adı, hamle sırası ve ipucu açık.',
  2: 'Kolay ve orta varyantlar karışık. İpucu açık.',
  3: 'Orta ve zor varyantların derin pozisyonları. İpucu ve hamle sırası yok.',
};

function pool(difficulty: Level, openings: string[]) {
  return ALL_CARDS.filter((c) => openings.includes(c.openingId) && (
    difficulty === 1 ? c.level === 1 : difficulty === 2 ? c.level <= 2 : c.level >= 2 && c.path.length >= 6));
}

export function Test() {
  const [difficulty, setDifficulty] = useState<Level>(1);
  const s = useStore();
  const unlocked = OPENINGS.filter((o) => isUnlocked(s, o.id));
  const [openings, setOpenings] = useState(unlocked.map((o) => o.id));
  const [count, setCount] = useState(10);
  const [session, setSession] = useState<{ id: number; cards: Card[] } | null>(null);
  const available = pool(difficulty, openings);

  return (
    <>
      <PageTitle title="Test Modu" sub="Pozisyonu gör, teorideki hamleyi tahtada oyna. Varyantlar karışık sorulur." />
      {session ? <Session key={session.id} cards={session.cards} difficulty={difficulty} requeue={false} onExit={() => setSession(null)} /> : (
        <div className="card flex flex-col gap-5 p-5">
          <div>
            <p className="label mb-2">Zorluk</p>
            <div className="flex flex-wrap gap-2">{([1, 2, 3] as Level[]).map((l) => <Chip key={l} on={difficulty === l} onClick={() => setDifficulty(l)}>{LEVEL_NAME[l]} · {POINTS[l]} XP</Chip>)}</div>
            <p className="mt-2 text-sm text-muted">{DIFFICULTY[difficulty]}</p>
          </div>
          <div>
            <p className="label mb-2">Açılışlar</p>
            <div className="flex flex-wrap gap-2">
              {unlocked.map((o) => <Chip key={o.id} on={openings.includes(o.id)} onClick={() => setOpenings((x) => (x.includes(o.id) ? x.filter((i) => i !== o.id) : [...x, o.id]))}>{o.name}</Chip>)}
              <button className="btn" onClick={() => setOpenings(openings.length === unlocked.length ? [] : unlocked.map((o) => o.id))}>
                {openings.length === unlocked.length ? 'Hiçbiri' : 'Hepsi'}
              </button>
            </div>
          </div>
          <div>
            <p className="label mb-2">Soru sayısı</p>
            <div className="flex gap-2">{[5, 10, 20, 40].map((n) => <Chip key={n} on={count === n} onClick={() => setCount(n)}>{n}</Chip>)}</div>
          </div>
          <div>
            <button className="btn btn-primary px-6 py-3" disabled={!available.length}
              onClick={() => setSession({ id: Date.now(), cards: shuffle(available).slice(0, count) })}>Testi başlat</button>
            <span className="ml-3 text-sm text-muted">{available.length ? `${available.length} pozisyonluk havuz` : 'En az bir açılış seç'}</span>
          </div>
        </div>
      )}
    </>
  );
}

export function Review() {
  const s = useStore();
  const due = dueCards(s);
  const [session, setSession] = useState<Card[] | null>(null);
  const scheduled = Object.entries(s.cards);
  const upcoming = [
    ['Şimdi', due.length],
    ['24 saat içinde', scheduled.filter(([, r]) => r.due > Date.now() && r.due <= Date.now() + 86_400_000).length],
    ['1–7 gün', scheduled.filter(([, r]) => r.due > Date.now() + 86_400_000 && r.due <= Date.now() + 7 * 86_400_000).length],
    ['Daha sonra', scheduled.filter(([, r]) => r.due > Date.now() + 7 * 86_400_000).length],
  ];
  return (
    <>
      <PageTitle title="Aralıklı Tekrar" sub="Doğru bildikçe aralık uzar (1 gün, 3 gün, sonra katlanarak). Yanlış yaptığın pozisyon hemen geri döner ve öne alınır." />
      {session ? <Session cards={session} difficulty={2} requeue onExit={() => setSession(null)} /> : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {upcoming.map(([label, n]) => <div key={label} className="card p-4"><p className="label">{label}</p><p className="mt-1 font-display text-2xl font-bold">{n}</p></div>)}
          </div>
          <div className="card mt-4 p-5">
            {due.length ? (
              <>
                <p className="mb-3">{due.length} pozisyonun tekrar zamanı geldi.</p>
                <button className="btn btn-primary px-6 py-3" onClick={() => setSession(due.slice(0, 20))}>Tekrara başla</button>
              </>
            ) : (
              <p className="text-muted">
                {scheduled.length ? 'Şu an bekleyen tekrar yok. ' : 'Tekrar programı boş. Bir varyant öğrendiğinde veya test çözdüğünde pozisyonlar buraya eklenir. '}
                <a className="text-accent underline" href={href('acilislar')}>Yeni varyant öğren</a>
              </p>
            )}
          </div>
        </>
      )}
    </>
  );
}

export function Daily() {
  const s = useStore();
  const [cards, setCards] = useState(() => dailyQueue(s));
  const [id, setId] = useState(0);
  return (
    <>
      <PageTitle title="Günlük Antrenman" sub="Önce tekrarı gelen pozisyonlar, ardından yeni teori." />
      <Session key={id} cards={cards} difficulty={2} requeue onExit={() => { setCards(dailyQueue(s)); setId(id + 1); }} />
    </>
  );
}
