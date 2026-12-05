import { Chess, type Move, type Square } from 'chess.js';
import type { Ply } from '../data/types';
import { theoryAt } from './theory';

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const NAME: Record<string, string> = { p: 'piyon', n: 'at', b: 'fil', r: 'kale', q: 'vezir', k: 'şah' };

/** Bir karedeki değişim dizisinde sırası gelen tarafın kazancı */
function exchange(g: Chess, square: string): number {
  const caps = g.moves({ verbose: true }).filter((m) => m.to === square && m.captured);
  if (!caps.length) return 0;
  caps.sort((a, b) => VALUE[a.piece] - VALUE[b.piece]);
  const m = caps[0];
  g.move(m);
  const gain = VALUE[m.captured!] - exchange(g, square);
  g.undo();
  return Math.max(0, gain);
}

function tactics(g: Chess, mv: Move): string | null {
  for (const reply of g.moves({ verbose: true })) {
    if (reply.san.endsWith('#')) return `Bu hamleden sonra rakip ${reply.san} ile mat eder.`;
  }
  let worst: { loss: number; move: Move } | null = null;
  for (const c of g.moves({ verbose: true }).filter((m) => m.captured)) {
    g.move(c);
    const gain = VALUE[c.captured!] - exchange(g, c.to);
    g.undo();
    const loss = gain - (mv.captured ? VALUE[mv.captured] : 0);
    if (loss > 0 && (!worst || loss > worst.loss)) worst = { loss, move: c };
  }
  if (!worst) return null;
  const { move } = worst;
  return `Malzeme kaybettiriyor: rakip ${move.san} ile ${move.to} karesindeki ${NAME[move.captured!]} taşını alabilir.`;
}

function principles(before: Chess, mv: Move): string[] {
  const out: string[] = [];
  const rank = mv.color === 'w' ? '1' : '8';
  const early = Number(before.fen().split(' ')[5]) <= 12;
  if (!early) return out;
  const homeMinors = (['b', 'c', 'f', 'g'] as const).filter((f) => {
    const p = before.get(`${f}${rank}` as Square);
    return p && p.color === mv.color && (p.type === 'n' || p.type === 'b');
  }).length;
  const castle = mv.san.startsWith('O-O');
  if (mv.piece === 'q' && homeMinors >= 2 && !mv.captured) out.push('Veziri hafif taşlardan önce çıkarmak, rakibe veziri kovalayarak tempo kazandırır.');
  if (mv.piece === 'k' && !castle) out.push('Şahı oynatmak rok hakkını kaybettirir ve şahı merkezde bırakır.');
  if (mv.piece === 'r' && homeMinors > 0 && !mv.captured) out.push('Hafif taşlar gelişmeden kaleyi oynatmak genellikle erkendir.');
  if ((mv.piece === 'n' || mv.piece === 'b') && mv.from[1] !== rank && homeMinors >= 2 && !mv.captured) out.push('Aynı taşı ikinci kez oynatıyorsun; açılışta önce diğer taşlarını geliştir.');
  if (mv.piece === 'n' && (mv.to[0] === 'a' || mv.to[0] === 'h')) out.push('Kenardaki at daha az kareyi kontrol eder.');
  if (mv.piece === 'p' && (mv.from[0] === 'a' || mv.from[0] === 'h')) out.push('Kenar piyonu hamlesi merkeze ve gelişime katkı sağlamaz.');
  if (mv.piece === 'p' && mv.from[0] === 'f') out.push('f piyonunu erken oynatmak kendi şahının köşegenini zayıflatabilir.');
  if (mv.piece === 'p' && mv.from[0] === 'g') out.push('g piyonu hamlesi şah kanadında kalıcı zayıf kareler bırakabilir.');
  if (mv.piece === 'b' && (mv.to === (mv.color === 'w' ? 'd3' : 'd6') || mv.to === (mv.color === 'w' ? 'e3' : 'e6'))) {
    const pawn = before.get(`${mv.to[0]}${mv.color === 'w' ? 2 : 7}` as Square);
    if (pawn?.type === 'p') out.push('Fil kendi merkez piyonunun önünü kapatıyor.');
  }
  return out;
}

export interface Feedback { kind: 'wrong' | 'theory'; title: string; reasons: string[]; hint: string }

/**
 * Yanlış hamleyi kural tabanlı olarak açıklar (satranç motoru kullanmaz):
 * elle yazılmış notlar → başka teori yolu → taktik kontrol → açılış prensipleri.
 */
export function explainWrong(fen: string, san: string, expected: Ply[]): Feedback {
  const hint = `Aranan fikir: ${expected[0].aim}`;
  const authored = expected.flatMap((p) => p.bad).find((b) => b.san === san);
  const before = new Chess(fen);
  const g = new Chess(fen);
  const mv = g.move(san);

  if (!authored) {
    const other = theoryAt(fen).find((t) => t.san === san);
    if (other) {
      return { kind: 'theory', title: `${san} teorik bir hamle, ama bu varyantın hamlesi değil`,
        reasons: [`${other.opening.name} – ${other.line.name} yolunda oynanır. Puan kaybetmedin; bu varyantın hamlesini bul.`], hint };
    }
  }
  const reasons: string[] = [];
  if (authored) reasons.push(authored.text);
  const tactic = tactics(g, mv);
  if (tactic) reasons.push(tactic);
  if (!authored) reasons.push(...principles(before, mv).slice(0, 2));
  if (!reasons.length) reasons.push('Kurallara uygun ve bariz bir taş kaybı yok, fakat çalıştığın teori hattında yer almıyor ve bu pozisyonun ana fikrini ertelemiş oluyor.');
  return { kind: 'wrong', title: `${san} burada doğru hamle değil`, reasons, hint };
}
