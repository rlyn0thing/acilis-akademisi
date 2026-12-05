import { describe, it, expect } from 'vitest';
import { Chess } from 'chess.js';
import { OPENINGS } from '../src/data';

describe('açılış verisi', () => {
  it('tüm hamleler, cevaplar ve yanlış hamle örnekleri kurallara uygun', () => {
    const errors: string[] = [];
    for (const o of OPENINGS) {
      const theory = new Map<string, Set<string>>();
      for (const l of o.lines) {
        const g = new Chess();
        for (const p of l.plies) {
          const k = g.fen(); (theory.get(k) ?? theory.set(k, new Set()).get(k)!).add(p.san);
          try { g.move(p.san); } catch { throw new Error(`${o.id}/${l.id}: ${l.plies.map((x) => x.san).join(' ')} -> ${p.san} (${g.history().length + 1})`); }
        }
      }
      for (const l of o.lines) {
        const g = new Chess();
        l.plies.forEach((p, i) => {
          const at = `${o.id}/${l.id} #${i + 1} ${p.san}`;
          const before = g.fen();
          for (const b of p.bad) {
            const t = new Chess(before);
            try { const mv = t.move(b.san); if (theory.get(before)!.has(mv.san)) errors.push(`${at}: yanlış örneği teori hamlesi ${b.san}`); }
            catch { errors.push(`${at}: yasal olmayan yanlış örneği ${b.san}`); }
          }
          try { const mv = g.move(p.san); if (mv.san !== p.san) errors.push(`${at}: SAN ${mv.san}`); }
          catch { errors.push(`${at}: YASAL DEĞİL`); throw new Error(errors.join('\n')); }
          for (const r of p.replies) {
            const t = new Chess(g.fen());
            try { const mv = t.move(r.san); if (mv.san !== r.san) errors.push(`${at}: cevap SAN ${r.san} -> ${mv.san}`); }
            catch { errors.push(`${at}: yasal olmayan cevap ${r.san}`); }
          }
        });
      }
    }
    expect(errors).toEqual([]);
  });
});
