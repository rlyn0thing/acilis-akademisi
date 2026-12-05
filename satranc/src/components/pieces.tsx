import type { CSSProperties } from 'react';
import { defaultPieces } from 'react-chessboard';
import type { PieceId } from '../lib/prefs';

type Set = typeof defaultPieces;
type Props = { svgStyle?: CSSProperties };
const CODES = ['wP', 'wN', 'wB', 'wR', 'wQ', 'wK', 'bP', 'bN', 'bB', 'bR', 'bQ', 'bK'];
const build = (render: (code: string, props?: Props) => React.JSX.Element): Set =>
  Object.fromEntries(CODES.map((c) => [c, (props?: Props) => render(c, props)]));

const ivory = build((code) => defaultPieces[code]({ fill: code[0] === 'w' ? '#f3e3bb' : '#3a2119' }));

/** Özgün, sade geometrik taşlar */
const SHAPES: Record<string, string> = {
  P: 'M22.5 11a6 6 0 1 1 0 12 6 6 0 0 1 0-12ZM17 25h11l4 12H13Z',
  R: 'M11 9h6v5h3V9h5v5h3V9h6v10l-4 3v11l4 4H11l4-4V22l-4-3Z',
  N: 'M13 37c0-8 3-12 9-16l-9 3-3-5 12-9 2-5 4 5c6 3 8 9 8 15v12Z',
  B: 'M22.5 5l3 4c6 5 8 10 4 17l-2 3 6 8H11.5l6-8-2-3c-4-7-2-12 4-17Z',
  Q: 'M8 12l8 8 6.500-13 6.500 13 8-8-5 25H13Z',
  K: 'M20 4h5v5h5v5h-5v4c8-5 17 3 8 12l-2 7H14l-2-7c-9-9 0-17 8-12v-4h-5V9h5Z',
};
const geo = build((code, props) => (
  <svg viewBox="0 0 45 45" width="100%" height="100%" style={props?.svgStyle}>
    <path d={SHAPES[code[1]]} fill={code[0] === 'w' ? '#fbfbfb' : '#14161a'} stroke={code[0] === 'w' ? '#14161a' : '#f1f1f1'} strokeWidth="1.600" strokeLinejoin="round" />
  </svg>
));

const LETTERS: Record<string, string> = { P: 'P', R: 'K', N: 'A', B: 'F', Q: 'V', K: 'Ş' };
const letter = build((code, props) => {
  const white = code[0] === 'w';
  const pawn = code[1] === 'P';
  return (
    <svg viewBox="0 0 45 45" width="100%" height="100%" style={props?.svgStyle}>
      <circle cx="22.500" cy="22.500" r={pawn ? 13 : 18} fill={white ? '#fbfbfb' : '#14161a'} stroke={white ? '#14161a' : '#f1f1f1'} strokeWidth="2" />
      <text x="22.500" y="23.500" textAnchor="middle" dominantBaseline="middle" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize={pawn ? 14 : 21} fill={white ? '#14161a' : '#fbfbfb'}>{LETTERS[code[1]]}</text>
    </svg>
  );
});

export const PIECES: Record<PieceId, Set> = { classic: defaultPieces, ivory, geo, letter };
