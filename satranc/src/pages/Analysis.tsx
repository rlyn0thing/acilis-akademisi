import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { useStudyTimer } from '../lib/store';
import { theoryAt } from '../lib/theory';
import { useBoardKeys, useFlipKey } from '../lib/keys';
import { Board, type BoardMove } from '../components/Board';
import { BoardLayout, CopyField, MoveList, NavButtons, PageTitle } from '../components/ui';

const START = new Chess().fen();
interface Entry { san: string; from: string; to: string; fen: string }
interface Game { start: string; moves: Entry[]; index: number }
interface EngineInfo { depth: number; score: string; pv: string }

function turkishStatus(g: Chess) {
  const side = g.turn() === 'w' ? 'Beyaz' : 'Siyah';
  if (g.isCheckmate()) return `Mat. ${g.turn() === 'w' ? 'Siyah' : 'Beyaz'} kazandı.`;
  if (g.isStalemate()) return 'Pat: berabere.';
  if (g.isInsufficientMaterial()) return 'Yetersiz malzeme: berabere.';
  if (g.isDrawByFiftyMoves()) return '50 hamle kuralı: berabere.';
  return `${side} oynar${g.inCheck() ? ' (şah çekildi)' : ''}.`;
}

function parseInfo(line: string): EngineInfo | null {
  if (!line.startsWith('info ') || !line.includes(' score ')) return null;
  const depth = Number(line.match(/\bdepth (\d+)/)?.[1] ?? 0);
  const scoreMatch = line.match(/\bscore (cp|mate) (-?\d+)/);
  const pv = line.match(/\bpv (.+)$/)?.[1];
  if (!scoreMatch || !depth) return null;
  const [, kind, raw] = scoreMatch;
  const value = Number(raw);
  const score = kind === 'mate' ? `Mat ${value > 0 ? '+' : ''}${value}` : `${value >= 0 ? '+' : ''}${(value / 100).toFixed(2)}`;
  return { depth, score, pv: pv ?? '' };
}

export function Analysis() {
  const [game, setGame] = useState<Game>({ start: START, moves: [], index: 0 });
  const [flipped, setFlipped] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [engineEnabled, setEngineEnabled] = useState(false);
  const [engineDepth, setEngineDepth] = useState(14);
  const [engineInfo, setEngineInfo] = useState<EngineInfo | null>(null);
  const [engineStatus, setEngineStatus] = useState('Motor kapalı');
  const workerRef = useRef<Worker | null>(null);
  const readyRef = useRef(false);
  const fenRef = useRef(START);
  const depthRef = useRef(14);
  useStudyTimer();

  const { moves, index, start } = game;
  const last = index ? moves[index - 1] : null;
  const fen = last?.fen ?? start;
  fenRef.current = fen;
  depthRef.current = engineDepth;
  const goTo = (n: number) => setGame((g) => ({ ...g, index: Math.max(0, Math.min(n, g.moves.length)) }));

  function play(m: BoardMove | string) {
    const chess = new Chess(start);
    moves.slice(0, index).forEach((e) => chess.move(e.san));
    const mv = chess.move(m);
    const entry = { san: mv.san, from: mv.from, to: mv.to, fen: chess.fen() };
    const same = moves[index]?.fen === entry.fen;
    setGame({ start, moves: same ? moves : [...moves.slice(0, index), entry], index: index + 1 });
  }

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

  useEffect(() => {
    if (!engineEnabled) {
      workerRef.current?.terminate(); workerRef.current = null; readyRef.current = false;
      setEngineInfo(null); setEngineStatus('Motor kapalı');
      return;
    }
    setEngineStatus('Stockfish başlatılıyor…');
    try {
      const worker = new Worker('/engine/stockfish-19-lite-single.js');
      workerRef.current = worker;
      worker.onmessage = (event: MessageEvent<string>) => {
        const line = String(event.data).trim();
        if (line === 'uciok') worker.postMessage('isready');
        if (line === 'readyok') {
          readyRef.current = true;
          setEngineStatus('Analiz ediyor');
          worker.postMessage(`position fen ${fenRef.current}`);
          worker.postMessage(`go depth ${depthRef.current}`);
        }
        const info = parseInfo(line);
        if (info) setEngineInfo(info);
        if (line.startsWith('bestmove')) setEngineStatus('Analiz tamamlandı');
      };
      worker.onerror = () => setEngineStatus('Motor yüklenemedi. Sayfayı yenileyip tekrar deneyin.');
      worker.postMessage('uci');
    } catch { setEngineStatus('Web Worker desteklenmiyor.'); }
    return () => { readyRef.current = false; workerRef.current?.terminate(); workerRef.current = null; };
  }, [engineEnabled]);

  useEffect(() => {
    if (!engineEnabled || !readyRef.current || !workerRef.current) return;
    setEngineInfo(null); setEngineStatus('Analiz ediyor');
    workerRef.current.postMessage('stop');
    workerRef.current.postMessage(`position fen ${fen}`);
    workerRef.current.postMessage(`go depth ${engineDepth}`);
  }, [fen, engineDepth, engineEnabled]);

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
  const chess = useMemo(() => new Chess(fen), [fen]);
  const pgnGame = new Chess(start);
  moves.slice(0, index).forEach((e) => pgnGame.move(e.san));
  const pgn = pgnGame.pgn().split('\n').filter((l) => !l.startsWith('[')).join(' ').trim();

  return (
    <>
      <PageTitle title="Analiz Tahtası" sub="Serbestçe oyna, pozisyonları incele ve yerel Stockfish motoruyla değerlendirme al." />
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
          <section className="card p-4" aria-label="Stockfish analizi">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="font-display font-semibold">♞ Stockfish analizi</p><p className="mt-1 text-xs text-muted">Lite · tek iş parçacığı · tarayıcıda çalışır</p></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={engineEnabled} onChange={(e) => setEngineEnabled(e.target.checked)} /> Motoru aç</label>
            </div>
            {engineEnabled && <>
              <div className="mt-3 flex items-center gap-3"><label className="label" htmlFor="engine-depth">Derinlik</label><select id="engine-depth" className="field py-1" value={engineDepth} onChange={(e) => setEngineDepth(Number(e.target.value))}>{[10, 12, 14, 16, 18, 20].map((n) => <option key={n} value={n}>{n}</option>)}</select><span className="text-xs text-muted" role="status">{engineStatus}</span></div>
              {engineInfo && <div className="mt-3 rounded-xl bg-bg p-3"><p className="flex items-center justify-between"><span className="label">DEĞERLENDİRME</span><strong className="font-mono text-accent">{engineInfo.score}</strong></p><p className="mt-1 text-xs text-muted">Derinlik {engineInfo.depth}</p>{engineInfo.pv && <p className="mt-2 break-words font-mono text-sm" aria-label="Önerilen devam yolu">{engineInfo.pv}</p>}</div>}
            </>}
          </section>
          <section className="card p-4">
            <p className="label mb-2">Hamle geçmişi (K şah, Q vezir, R kale, B fil, N at)</p>
            <MoveList moves={moves.map((m) => m.san)} current={index} onSelect={goTo} />
          </section>
          <section className="card p-4">
            <p className="label mb-2">Kütüphanedeki teori</p>
            {options.length ? <><div className="flex flex-wrap gap-2">{options.map((san) => <button key={san} className="btn font-mono" onClick={() => play(san)}>{san}</button>)}</div><p className="mt-3 text-sm text-muted">{names.slice(0, 5).join(' / ')}{names.length > 5 && ` ve ${names.length - 5} varyant daha`}</p></p> : <p className="text-sm text-muted">Bu pozisyon kütüphanedeki varyantların dışında.</p>}
          </section>
          <form className="card p-4" onSubmit={load}>
            <label className="label mb-2 block" htmlFor="fen-in">FEN yükle</label>
            <div className="flex gap-2"><input id="fen-in" className="field min-w-0 flex-1 font-mono text-xs" value={input} onChange={(e) => setInput(e.target.value)} placeholder="rnbqkbnr/pppppppp/8/…" /><button className="btn" type="submit" disabled={!input.trim()}>Yükle</button></div>
            {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
          </form>
        </>}
      />
    </>
  );
}
