import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess, type Square } from 'chess.js';
import { BOARDS } from '../lib/prefs';
import { useStore } from '../lib/store';
import { play } from '../lib/sound';
import { fenKey } from '../lib/theory';
import { PIECES } from './pieces';

export interface BoardMove { from: string; to: string; promotion?: string }
export interface BoardArrow { from: string; to: string; color?: string }

interface Props {
  fen: string;
  orientation?: 'white' | 'black';
  /** Yoksa tahta salt görüntüdür */
  onMove?: (m: BoardMove) => void;
  lastMove?: { from: string; to: string } | null;
  arrows?: BoardArrow[];
  hintSquare?: string | null;
  flash?: 'ok' | 'bad' | null;
  /** Doğru hamle rozetinin çıkacağı kare */
  badge?: string | null;
  mini?: boolean;
}

const PROMO = { q: 'Vezir', r: 'Kale', b: 'Fil', n: 'At' } as const;

/** from pozisyonundan to pozisyonuna götüren tek hamle */
function moveBetween(from: string, to: string) {
  const key = fenKey(to);
  return new Chess(from).moves({ verbose: true }).find((m) => fenKey(m.after) === key);
}

function squarePosition(square: string, orientation: 'white' | 'black'): CSSProperties {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  const x = orientation === 'white' ? file : 7 - file;
  const y = orientation === 'white' ? 7 - rank : rank;
  return { left: `${x * 12.5}%`, top: `${y * 12.5}%`, width: '12.5%', height: '12.5%' };
}

export function Board({ fen, orientation = 'white', onMove, lastMove, arrows = [], hintSquare, flash, badge, mini }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { prefs } = useStore();
  const colors = BOARDS[prefs.board];
  const game = useMemo(() => new Chess(fen), [fen]);
  const [selected, setSelected] = useState<string | null>(null);
  const [promotion, setPromotion] = useState<BoardMove | null>(null);
  const [capture, setCapture] = useState<{ square: string; n: number } | null>(null);
  const previous = useRef(fen);
  useEffect(() => { setSelected(null); setPromotion(null); }, [fen]);

  // Pozisyon değişince hamle türüne uygun ses ve taş alma efekti
  useEffect(() => {
    const before = previous.current;
    previous.current = fen;
    if (mini || before === fen) return;
    setCapture(null);
    const mv = moveBetween(before, fen);
    if (!mv) { play('move'); return; }
    if (mv.captured) setCapture({ square: mv.to, n: Date.now() });
    play(game.inCheck() ? 'check' : mv.promotion ? 'promote' : mv.san.startsWith('O-O') ? 'castle' : mv.captured ? 'capture' : 'move');
  }, [fen]);

  const targets = selected ? game.moves({ square: selected as Square, verbose: true }) : [];

  /** Yasal hamleyse iletir (piyon terfisinde önce taş seçtirir) */
  function attempt(from: string, to: string): boolean {
    const legal = game.moves({ square: from as Square, verbose: true }).filter((m) => m.to === to);
    if (!legal.length || !onMove) return false;
    setSelected(null);
    if (legal[0].promotion) { setPromotion({ from, to }); return false; }
    onMove({ from, to });
    return true;
  }

  const styles: Record<string, CSSProperties> = {};
  if (lastMove) for (const s of [lastMove.from, lastMove.to]) styles[s] = { background: 'rgba(215, 190, 60, .55)' };
  const king = game.inCheck() ? game.board().flat().find((p) => p?.type === 'k' && p.color === game.turn()) : null;
  if (king) styles[king.square] = { background: 'radial-gradient(circle, rgba(230,40,40,.95) 20%, rgba(230,60,60,.35) 75%)' };
  if (hintSquare) styles[hintSquare] = { boxShadow: 'inset 0 0 0 4px var(--color-accent)' };
  if (selected) {
    styles[selected] = { background: 'color-mix(in srgb, var(--color-accent) 70%, transparent)', boxShadow: 'inset 0 0 0 3px rgba(0,0,0,.35)' };
    for (const t of targets) {
      styles[t.to] = { ...styles[t.to], cursor: 'pointer', backgroundImage: t.captured
        ? 'radial-gradient(circle, transparent 58%, rgba(15,25,20,.55) 60%, rgba(15,25,20,.55) 70%, transparent 72%)'
        : 'radial-gradient(circle, rgba(15,25,20,.5) 18%, transparent 20%)' };
    }
  }
  const animate = prefs.anim !== 'off';
  const Pieces = PIECES[prefs.pieces];

  return (
    <div className={`relative overflow-hidden rounded-md ring-2 transition-shadow ${flash === 'ok' ? 'ring-accent' : flash === 'bad' ? 'ring-danger shake' : 'ring-line'}`}
      data-testid={mini ? 'mini-board' : 'board'} data-fen={fen}>
      <Chessboard options={{
        id: `b${id}`,
        position: fen,
        pieces: Pieces,
        boardOrientation: orientation,
        darkSquareStyle: { backgroundColor: colors.dark },
        lightSquareStyle: { backgroundColor: colors.light },
        darkSquareNotationStyle: { color: '#ffffff', fontWeight: 600 },
        lightSquareNotationStyle: { color: '#1b1e23', fontWeight: 600 },
        showNotation: !mini,
        squareStyles: styles,
        allowDragging: !!onMove,
        allowDrawingArrows: !mini,
        showAnimations: animate && !mini,
        animationDurationInMs: prefs.anim === 'low' ? 110 : 220,
        arrows: arrows.map((a) => ({ startSquare: a.from, endSquare: a.to, color: a.color ?? '#22c55e' })),
        canDragPiece: ({ piece }) => !!onMove && piece.pieceType[0] === game.turn(),
        onPieceDrag: ({ square }) => square && setSelected(square),
        onPieceDrop: ({ sourceSquare, targetSquare }) => (targetSquare ? attempt(sourceSquare, targetSquare) : false),
        onSquareClick: ({ square }) => {
          if (!onMove) return;
          if (selected && selected !== square && attempt(selected, square)) return;
          const p = game.get(square as Square);
          setSelected(p && p.color === game.turn() && selected !== square ? square : null);
        },
      }} />
      {animate && king && <span key={fen} className="check-pulse pointer-events-none absolute z-10" style={squarePosition(king.square, orientation)} />}
      {animate && capture && <span key={capture.n} className="capture-burst pointer-events-none absolute z-10" style={squarePosition(capture.square, orientation)} />}
      {badge && (
        <span className="pointer-events-none absolute z-10" style={squarePosition(badge, orientation)} data-testid="ok-badge">
          <span className="ok-badge absolute -right-1 -top-1 grid h-1/2 w-1/2 min-w-5 place-items-center rounded-full bg-accent text-sm font-black text-ink shadow">✓</span>
        </span>
      )}
      {promotion && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-black/70">
          <div className="card flex flex-col items-center gap-3 p-4">
            <p className="font-semibold">Terfi taşını seç</p>
            <div className="flex gap-2">
              {(Object.keys(PROMO) as (keyof typeof PROMO)[]).map((p) => {
                const Piece = Pieces[`${game.turn()}${p.toUpperCase()}`];
                return (
                  <button key={p} className="h-14 w-14 rounded-md bg-[#8d939d] hover:bg-accent" aria-label={PROMO[p]}
                    onClick={() => { onMove?.({ ...promotion, promotion: p }); setPromotion(null); }}>
                    <Piece />
                  </button>
                );
              })}
            </div>
            <button className="btn" onClick={() => setPromotion(null)}>Vazgeç</button>
          </div>
        </div>
      )}
    </div>
  );
}
