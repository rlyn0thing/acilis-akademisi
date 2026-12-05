import { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { openingById } from '../data';
import type { Line, Opening } from '../data/types';
import { href } from '../lib/router';
import { completeLine, recordMove, useStore, useStudyTimer, visitLine } from '../lib/store';
import { isUnlocked } from '../lib/game';
import { play } from '../lib/sound';
import { useBoardKeys, useFlipKey } from '../lib/keys';
import { LockedOpening } from '../components/game';
import { cardIdFor, lineSteps, moveLabel, repliesAt } from '../lib/theory';
import { explainWrong, type Feedback } from '../lib/explain';
import { Board, type BoardArrow, type BoardMove } from '../components/Board';
import { BoardLayout, CopyField, MoveList, NavButtons, PageTitle } from '../components/ui';
import { Library } from './Library';

export function Learn({ openingId, lineId }: { openingId: string; lineId: string }) {
  const o = openingById(openingId);
  const line = o?.lines.find((l) => l.id === lineId) ?? o?.lines[0];
  const s = useStore();
  if (!o || !line) return <Library />;
  if (!isUnlocked(s, o.id)) return <LockedOpening id={o.id} name={o.name} />;
  return <Lesson key={`${o.id}/${line.id}`} o={o} line={line} />;
}

export function FeedbackBox({ f }: { f: Feedback }) {
  return (
    <div role="alert" data-testid="feedback" className={`fade rounded-xl border p-4 ${f.kind === 'theory' ? 'border-warn/50 bg-warn/10' : 'border-danger/50 bg-danger/10'}`}>
      <p className="font-semibold">{f.title}</p>
      {f.reasons.map((r) => <p key={r} className="mt-1 text-sm">{r}</p>)}
      <p className="mt-2 text-sm text-muted">{f.hint}</p>
    </div>
  );
}

function Lesson({ o, line }: { o: Opening; line: Line }) {
  const steps = lineSteps(line);
  const [index, setIndex] = useState(0);
  const [reached, setReached] = useState(0);
  const [guided, setGuided] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [wrongArrow, setWrongArrow] = useState(0);
  const [hint, setHint] = useState(0);
  const [reply, setReply] = useState<string | null>(null);
  const played = useRef(new Set<number>());
  const [done, setDone] = useState(false);
  const [gained, setGained] = useState(0);
  const [badge, setBadge] = useState<string | null>(null);
  useStudyTimer();
  useEffect(() => { visitLine(o.id, line.id); }, [o.id, line.id]);

  const next = steps[index];
  const prev = index ? steps[index - 1] : null;
  const myTurn = !!next && next.before.split(' ')[1] === o.side;
  const userPlies = steps.map((s, i) => ({ s, i })).filter(({ s }) => s.before.split(' ')[1] === o.side);
  const fen = prev?.after ?? steps[0].before;

  const goTo = (n: number) => {
    setIndex(n); setReached((r) => Math.max(r, n)); setFeedback(null); setHint(0); setReply(null); setBadge(null);
  };

  // Rakibin hamlesi otomatik oynanır (geriye bakılırken değil)
  useEffect(() => {
    if (!next || myTurn || index < reached) return;
    const t = setTimeout(() => goTo(index + 1), index === 0 ? 700 : 1100);
    return () => clearTimeout(t);
  }, [index, reached, myTurn]);

  useEffect(() => {
    if (index === steps.length && userPlies.every(({ i }) => played.current.has(i))) {
      setGained(completeLine(o.id, line.id));
      setDone(true);
      play('complete', 350);
    }
  }, [index]);

  function onMove(m: BoardMove) {
    if (!next) return;
    const g = new Chess(fen);
    const san = g.move(m).san;
    const cardId = cardIdFor(o.id, fen);
    if (san === next.ply.san) {
      if (!played.current.has(index)) recordMove(cardId, true, !guided && hint === 0 && !feedback, guided || hint ? 2 : 4);
      played.current.add(index);
      goTo(index + 1);
      setBadge(next.to);
      play('correct', 170);
    } else {
      const f = explainWrong(fen, san, [next.ply]);
      setFeedback(f);
      setWrongArrow((n) => n + 1);
      play('wrong');
      if (f.kind === 'wrong') recordMove(cardId, false);
    }
  }

  const restart = () => { played.current.clear(); setDone(false); setIndex(0); setReached(0); setFeedback(null); setHint(0); setReply(null); };

  const switchLine = (d: number) => {
    const i = (o.lines.indexOf(line) + d + o.lines.length) % o.lines.length;
    window.location.hash = href('ogren', o.id, o.lines[i].id);
  };
  useBoardKeys({
    prev: () => index > 0 && goTo(index - 1), next: () => index < steps.length && goTo(index + 1),
    first: () => goTo(0), last: () => goTo(steps.length), up: () => switchLine(-1), down: () => switchLine(1),
  });
  useFlipKey(() => setFlipped((f) => !f));

  const arrows: BoardArrow[] = [];
  if (next && myTurn && (guided || hint > 1)) arrows.push({ from: next.from, to: next.to });
  const replies = prev ? repliesAt(prev.after, prev.ply.replies, o.id) : [];
  if (reply && prev) {
    const mv = new Chess(prev.after).move(reply);
    arrows.push({ from: mv.from, to: mv.to, color: '#f59e0b' });
  }
  const nextLine = o.lines[(o.lines.indexOf(line) + 1) % o.lines.length];

  return (
    <>
      <a href={href('acilis', o.id)} className="text-sm text-muted hover:text-accent">← {o.name}</a>
      <PageTitle title={line.name} sub={`${o.name} · ${o.side === 'w' ? 'Beyaz' : 'Siyah'} sensin. ${line.summary}`}>
        <select className="field max-w-full" aria-label="Varyant seç" value={line.id} onChange={(e) => { window.location.hash = href('ogren', o.id, e.target.value); }}>
          {o.lines.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </PageTitle>
      <BoardLayout
        board={<>
          <Board key={wrongArrow} fen={fen} orientation={(o.side === 'w') !== flipped ? 'white' : 'black'}
            onMove={myTurn ? onMove : undefined} lastMove={prev} arrows={arrows}
            hintSquare={hint > 0 && myTurn ? next.from : null} flash={feedback?.kind === 'wrong' ? 'bad' : badge ? 'ok' : null} badge={badge} />
          <NavButtons index={index} length={steps.length} onChange={goTo} onFlip={() => setFlipped(!flipped)} />
          <CopyField label="FEN" value={fen} />
        </>}
        side={<>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-lg border border-line p-0.5" role="group" aria-label="Öğrenme biçimi">
              {[[true, 'Rehberli'], [false, 'Ezberden']].map(([v, label]) => (
                <button key={String(label)} onClick={() => { setGuided(v as boolean); setHint(0); }} aria-pressed={guided === v}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium ${guided === v ? 'bg-accent text-ink' : 'text-muted'}`}>{label}</button>
              ))}
            </div>
            <button className="btn" onClick={restart}>↺ Baştan başla</button>
            <span className="ml-auto text-sm tabular-nums text-muted">{index}/{steps.length} yarım hamle</span>
          </div>

          {feedback && <FeedbackBox f={feedback} />}

          {next ? (
            <section className="card border-accent/40 p-4" data-testid="prompt">
              {myTurn ? (
                <>
                  <p className="label text-accent">Sıra sende</p>
                  {guided || hint > 1 ? (
                    <>
                      <p className="mt-1 font-display text-xl font-bold">{moveLabel(index, next.ply.san)} <span className="text-sm font-normal text-muted">oyna</span></p>
                      <p className="mt-2 text-sm"><b>Neden: </b>{next.ply.why}</p>
                      <p className="mt-1 text-sm"><b>Stratejik amaç: </b>{next.ply.aim}</p>
                    </>
                  ) : (
                    <>
                      <p className="mt-1">Teorik hamleyi hatırlayıp tahtada oyna.</p>
                      {hint === 1 && <p className="mt-1 text-sm text-muted">İpucu: işaretli taşı oynat. {next.ply.aim}</p>}
                      <button className="btn mt-3" onClick={() => setHint(hint + 1)}>{hint ? 'Hamleyi göster' : 'İpucu al'}</button>
                    </>
                  )}
                </>
              ) : (
                <>
                  <p className="text-muted">Rakibin hamlesi…</p>
                  {index < reached && <button className="btn mt-2" onClick={() => goTo(index + 1)}>Devam et</button>}
                </>
              )}
            </section>
          ) : (
            <section className="card fade border-accent p-4" data-testid="complete">
              <p className="font-display text-xl font-bold">{done ? 'Varyant tamamlandı' : 'Varyantın sonu'}</p>
              <p className="mt-1 text-sm text-muted">
                {done ? `Bu hattaki pozisyonlar tekrar programına eklendi.${gained ? ` Ödül: +${gained} XP.` : ''}` : 'Bazı hamleleri İleri ile geçtin. Tamamlanmış sayılması için baştan başlayıp hepsini kendin oyna.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn" onClick={() => { restart(); if (done) setGuided(false); }}>{done ? 'Ezberden tekrar et' : 'Baştan başla'}</button>
                <a className="btn btn-primary" href={href('ogren', o.id, nextLine.id)}>Sonraki varyant</a>
                <a className="btn" href={href('tekrar')}>Tekrara git</a>
              </div>
            </section>
          )}

          {prev && (
            <section className="card fade p-4" key={index} data-testid="explanation">
              <p className="label">Son hamle</p>
              <p className="mt-1 font-display text-lg font-bold">{moveLabel(index - 1, prev.ply.san)}</p>
              <p className="mt-1 text-sm"><b>Neden: </b>{prev.ply.why}</p>
              <p className="mt-1 text-sm"><b>Stratejik amaç: </b>{prev.ply.aim}</p>
              {replies.length > 0 && (
                <div className="mt-3">
                  <p className="label">{prev.before.split(' ')[1] === o.side ? 'Rakibin olası cevapları' : 'Bu hamleye verilen cevaplar'} (tahtada görmek için dokun)</p>
                  <ul className="mt-1 space-y-1">
                    {/* Ezber modunda doğru cevabı ele verme */}
                    {(myTurn && !guided ? [] : replies).map((r) => (
                      <li key={r.san}>
                        <button onClick={() => setReply(reply === r.san ? null : r.san)} aria-pressed={reply === r.san}
                          className={`flex w-full gap-3 rounded-md px-2 py-1 text-left text-sm ${reply === r.san ? 'bg-warn/15' : 'hover:bg-text/5'}`}>
                          <span className="w-14 shrink-0 font-mono font-bold">{r.san}</span><span className="text-muted">{r.text}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {myTurn && !guided && <p className="text-sm text-muted">Hamleni yaptıktan sonra gösterilir.</p>}
                </div>
              )}
            </section>
          )}

          <section className="card p-4">
            <p className="label mb-2">Hamle geçmişi</p>
            <MoveList moves={line.plies.map((p) => p.san)} maxVisible={reached} current={index} onSelect={goTo} />
          </section>
        </>}
      />
    </>
  );
}
