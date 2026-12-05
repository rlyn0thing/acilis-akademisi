import { useState } from 'react';
import { Chess } from 'chess.js';
import { useStudyTimer } from '../lib/store';
import { theoryAt } from '../lib/theory';
import { useBoardKeys, useFlipKey } from '../lib/keys';
import { Board, type BoardMove } from '../components/Board';
import { BoardLayout, CopyField, MoveList, NavButtons, PageTitle } from '../components/ui';

const START = new Chess().fen();
interface Entry { san: string; from: string; to: string; fen: string }
interface Game { start: string; moves: Entry[]; index: number }

function turkishStatus(g: Chess) {
  const side = g.turn() === 'w' ? 'Beyaz' : 'Siyah';
  if (g.isCheckmate()) return `Mat. ${g.turn() === 'w' ? 'Siyah' : 'Beyaz'} kazandı.`;
  if (g.isStalemate()) return 'Pat: berabere.';
  if (g.isInsufficientMaterial()) return 'Yetersiz malzeme: berabere.';
  if (g.isDrawByFiftyMoves()) return '50 hamle kuralı: berabere.';
  return `${side} oynar${g.inCheck() ? ' (şah çekildi)' : ''}.`;
}

export function Analysis() {
  const [game, setGame] = useState<Game>({ start: START, moves: [], index: 0 });
  const [flipped, setFlipped] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  useStudyTimer();

  const { moves, index, start } = game;
  const last = index ? moves[index - 1] : null;
  const fen = last?.fen ?? start;
  const goTo = (n: number) => setGame((g) => ({ ...g, index: Math.max(0, Math.min(n, g.moves.length)) }));

  function play(m: BoardMove | string) {
    // Üçlü tekrar tespiti için oyunu baştan kur
    const chess = new Chess(start);
    moves.slice(0, index).forEach((e) => chess.move(e.san));
    const mv = chess.move(m);
    const entry = { san: mv.san, from: mv.from, to: mv.to, fen: chess.fen() };
    const same = moves[index]?.fen === entry.fen;
    setGame({ start, moves: same ? moves : [...moves.slice(0, index), entry], index: index + 1 });
  }

  /** ↑/↓: son hamleyi teorideki diğer seçeneklerle değiştirir */
  const cycle = (d: number) => {
    if (!index) return;
    const before = index > 1 ? moves[index - 2].fen : start;
    const options = [...new Set(theoryAt(before).map((t) => t.san))];
    if (!options.length) return;
    const current = options.indexOf(moves[index - 1].san);
    const san = options[current < 0 ? 0 : (current + d + options.length) % options.length];
    const chess = new Chess(before);
    const mv = chess.move(san);
    setGame({ start, moves: [...moves.slice(0, index - 1), { san: mv.san, from: mv.from, to: mv.to, fen: chess.fen() }], index });
  };
  useBoardKeys({
    prev: () => goTo(index - 1), next: () => goTo(index + 1), first: () => goTo(0), last: () => goTo(moves.length),
    up: () => cycle(-1), down: () => cycle(1),
  });
  useFlipKey(() => setFlipped((f) => !f));

  const load = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const c = new Chess(input.trim());
      setGame({ start: c.fen(), moves: [], index: 0 });
      setError(''); setInput('');
    } catch { setError('Geçersiz FEN. Altı alanlı tam FEN satırını yapıştır.'); }
  };

  const theory = theoryAt(fen);
  const names = [...new Set(theory.map((t) => `${t.opening.name} · ${t.line.name}`))];
  const options = [...new Set(theory.map((t) => t.san))];
  const chess = new Chess(fen);
  const pgnGame = new Chess(start);
  moves.slice(0, index).forEach((e) => pgnGame.move(e.san));
  const pgn = pgnGame.pgn().split('\n').filter((l) => !l.startsWith('[')).join(' ').trim();

  return (
    <>
      <PageTitle title="Analiz Tahtası" sub="İki taraf için serbestçe oyna. Taşı sürükle ya da önce taşa, sonra hedef kareye dokun. Ok tuşları hamleler ve teorik alternatifler arasında gezer; ? ile tüm kısayollar." />
      <BoardLayout
        board={<>
          <Board fen={fen} orientation={flipped ? 'black' : 'white'} onMove={play} lastMove={last} />
          <NavButtons index={index} length={moves.length} onChange={goTo} onFlip={() => setFlipped(!flipped)} />
          <CopyField label="FEN" value={fen} />
          <CopyField label="PGN" value={pgn} />
        </>}
        side={<>
          <section className="card p-4">
            <p className="font-semibold" data-testid="status">{turkishStatus(chess)}</p>
            <button className="btn mt-3" onClick={() => { setGame({ start: START, moves: [], index: 0 }); setError(''); }}>Tahtayı sıfırla</button>
          </section>
          <section className="card p-4">
            <p className="label mb-2">Hamle geçmişi (K şah, Q vezir, R kale, B fil, N at)</p>
            <MoveList moves={moves.map((m) => m.san)} current={index} onSelect={goTo} />
          </section>
          <section className="card p-4">
            <p className="label mb-2">Kütüphanedeki teori</p>
            {options.length ? (
              <>
                <div className="flex flex-wrap gap-2">{options.map((san) => <button key={san} className="btn font-mono" onClick={() => play(san)}>{san}</button>)}</div>
                <p className="mt-3 text-sm text-muted">{names.slice(0, 5).join(' / ')}{names.length > 5 && ` ve ${names.length - 5} varyant daha`}</p>
              </>
            ) : <p className="text-sm text-muted">Bu pozisyon kütüphanedeki varyantların dışında.</p>}
          </section>
          <form className="card p-4" onSubmit={load}>
            <label className="label mb-2 block" htmlFor="fen-in">FEN yükle</label>
            <div className="flex gap-2">
              <input id="fen-in" className="field min-w-0 flex-1 font-mono text-xs" value={input} onChange={(e) => setInput(e.target.value)} placeholder="rnbqkbnr/pppppppp/8/…" />
              <button className="btn" type="submit" disabled={!input.trim()}>Yükle</button>
            </div>
            {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
          </form>
        </>}
      />
    </>
  );
}
