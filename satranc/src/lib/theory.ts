import { Chess } from 'chess.js';
import { OPENINGS, openingById } from '../data';
import type { Level, Line, MoveNote, Opening, Ply } from '../data/types';

/** Hamle sayaçları hariç FEN: aynı pozisyonu tanımak için */
export const fenKey = (fen: string) => fen.split(' ').slice(0, 4).join(' ');

export interface LineStep { before: string; after: string; from: string; to: string; ply: Ply }

const cache = new Map<Line, LineStep[]>();
export function lineSteps(line: Line): LineStep[] {
  let s = cache.get(line);
  if (!s) {
    const g = new Chess();
    s = line.plies.map((ply) => {
      const before = g.fen();
      const mv = g.move(ply.san);
      return { before, after: g.fen(), from: mv.from, to: mv.to, ply };
    });
    cache.set(line, s);
  }
  return s;
}

export interface TheoryMove { san: string; opening: Opening; line: Line; ply: Ply }
const index = new Map<string, TheoryMove[]>();

/** Kullanıcının kendi tarafında bulması gereken pozisyon */
export interface Card {
  id: string; openingId: string; fen: string; answers: TheoryMove[]; level: Level;
  path: string[]; last?: { from: string; to: string };
}
const cards = new Map<string, Card>();

for (const opening of OPENINGS) {
  for (const line of opening.lines) {
    const steps = lineSteps(line);
    steps.forEach((st, i) => {
      const key = fenKey(st.before);
      const entry = { san: st.ply.san, opening, line, ply: st.ply };
      index.set(key, [...(index.get(key) ?? []), entry]);
      if (st.before.split(' ')[1] !== opening.side) return;
      const id = `${opening.id}|${key}`;
      let c = cards.get(id);
      if (!c) {
        c = { id, openingId: opening.id, fen: st.before, answers: [], level: line.level,
          path: line.plies.slice(0, i).map((p) => p.san), last: i ? { from: steps[i - 1].from, to: steps[i - 1].to } : undefined };
        cards.set(id, c);
      }
      c.level = Math.min(c.level, line.level) as Level;
      c.answers.push(entry);
    });
  }
}

export const ALL_CARDS = [...cards.values()];
export const cardById = (id: string) => cards.get(id);
export const cardIdFor = (openingId: string, fen: string) => `${openingId}|${fenKey(fen)}`;
export const cardsOf = (openingId: string) => ALL_CARDS.filter((c) => c.openingId === openingId);
export const theoryAt = (fen: string) => index.get(fenKey(fen)) ?? [];

/** Bir pozisyondaki olası cevaplar: elle yazılmış notlar + kütüphanedeki teorik devamlar */
export function repliesAt(fen: string, authored: MoveNote[], openingId?: string): MoveNote[] {
  const out = authored.filter((r, i) => authored.findIndex((x) => x.san === r.san) === i);
  const all = theoryAt(fen);
  const own = all.filter((t) => t.opening.id === openingId);
  for (const t of own.length ? own : all) {
    if (!out.some((r) => r.san === t.san)) out.push({ san: t.san, text: `${t.line.name} devamı` });
  }
  return out;
}

export const moveLabel = (index0: number, san: string) =>
  `${Math.floor(index0 / 2) + 1}${index0 % 2 ? '...' : '.'} ${san}`;

export function pathText(path: string[]) {
  return path.map((s, i) => (i % 2 ? s : `${i / 2 + 1}. ${s}`)).join(' ');
}

export const getOpening = openingById;
