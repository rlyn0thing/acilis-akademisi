import { describe, it, expect } from 'vitest';
import { OPENINGS } from '../src/data';
import { explainWrong } from '../src/lib/explain';
import { schedule } from '../src/lib/store';
import { levelOf, levelStart } from '../src/lib/game';
import { lineSteps } from '../src/lib/theory';

const DAY = 86_400_000;

describe('aralıklı tekrar', () => {
  it('doğru cevaplarda aralık uzar, yanlışta sıfırlanır', () => {
    let c = schedule(undefined, true, 0);
    expect(c.interval).toBe(1);
    c = schedule(c, true, DAY);
    expect(c.interval).toBe(3);
    c = schedule(c, true, 4 * DAY);
    expect(c.interval).toBeGreaterThan(3);
    c = schedule(c, false, 20 * DAY);
    expect(c).toMatchObject({ interval: 0, streak: 0, due: 20 * DAY + 60_000 });
  });
  it('erken yapılan ek tekrar aralığı büyütmez', () => {
    const c = schedule(undefined, true, 0);
    expect(schedule(c, true, 1000).interval).toBe(1);
  });
});

describe('yanlış hamle açıklaması', () => {
  const italian = OPENINGS[0].lines[0];
  const at = (i: number) => lineSteps(italian)[i];
  it('taş kaybettiren hamleyi bildirir', () => {
    const f = explainWrong(at(6).before, 'Ng5', [at(6).ply]);
    expect(f.reasons.join(' ')).toContain('Malzeme kaybettiriyor');
  });
  it('başka varyantın teorisini cezalandırmaz', () => {
    expect(explainWrong(at(4).before, 'Bb5', [at(4).ply]).kind).toBe('theory');
  });
});

describe('oyunlaştırma', () => {
  it('seviye eşikleri tutarlı', () => {
    for (let l = 1; l < 12; l++) {
      expect(levelOf(levelStart(l))).toBe(l);
      expect(levelOf(levelStart(l + 1) - 1)).toBe(l);
    }
  });
});
