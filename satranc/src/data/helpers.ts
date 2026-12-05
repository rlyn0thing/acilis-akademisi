import type { MoveNote, Ply } from './types';

const notes = (s: string): MoveNote[] =>
  s ? s.split(/;(?=\s*(?:O-O(?:-O)?|[KQRBN]?[a-h1-8]?x?[a-h][1-8])[+#]?\s*:)/).map((part) => {
    const i = part.indexOf(':');
    return { san: part.slice(0, i).trim(), text: part.slice(i + 1).trim() };
  }) : [];

/** m(hamle, neden, amaç, "cevap:not;cevap:not", "yanlış:neden") */
export const m = (san: string, why: string, aim: string, replies = '', bad = ''): Ply =>
  ({ san, why, aim, replies: notes(replies), bad: notes(bad) });
