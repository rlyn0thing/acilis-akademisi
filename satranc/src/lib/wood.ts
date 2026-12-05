/**
 * Kısa ve kuru ahşap taş sesleri (çevrim içi satranç sitelerindeki tarzda):
 * temas darbesi + hızlı sönümlenen birkaç titreşim modu, yankı yok.
 */
export type WoodKind = 'place' | 'capture';

/** [frekans Hz, sönüm süresi sn, genlik] */
type Mode = [number, number, number];

const BODY: Mode[] = [[205, 0.013, 0.9], [392, 0.01, 0.75], [640, 0.007, 0.4]];
const TOP: Mode[] = [[1150, 0.0048, 0.34], [1980, 0.0032, 0.2], [3100, 0.002, 0.1]];
const CLACK: Mode[] = [[520, 0.012, 0.6], [1270, 0.009, 0.7], [2240, 0.0065, 0.5], [3600, 0.004, 0.28]];

/** Tekrarlanabilir rastgele sayı (her varyant biraz farklı, ama kararlı) */
function random(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

function strike(out: Float32Array, rate: number, at: number, modes: Mode[], gain: number, rnd: () => number) {
  const start = Math.floor(at * rate);
  const attack = 0.0006 * rate;
  for (const [freq, decay, amp] of modes) {
    const f = freq * (1 + (rnd() - 0.5) * 0.07);
    const d = decay * (0.85 + rnd() * 0.3);
    const a = amp * gain * (0.75 + rnd() * 0.5);
    const phase = rnd() * 0.6;
    const length = Math.min(out.length - start, Math.floor(d * 7 * rate));
    for (let i = 0; i < length; i++) {
      out[start + i] += a * Math.min(1, i / attack) * Math.exp(-i / (d * rate)) * Math.sin((2 * Math.PI * f * i) / rate + phase);
    }
  }
}

/** Temas anındaki kısa "tak": yumuşatılmış gürültü patlaması */
function contact(out: Float32Array, rate: number, at: number, gain: number, brightness: number, rnd: () => number) {
  const start = Math.floor(at * rate);
  let low = 0, lower = 0;
  const smooth = 1 - Math.exp((-2 * Math.PI * brightness) / rate);
  for (let i = 0; i < 0.012 * rate && start + i < out.length; i++) {
    low += smooth * (rnd() * 2 - 1 - low);
    lower += 0.12 * (low - lower);
    out[start + i] += gain * (low - lower) * Math.exp(-i / (0.0017 * rate));
  }
}

export function woodSound(kind: WoodKind, rate: number, seed: number): Float32Array<ArrayBuffer> {
  const rnd = random(seed * 7919 + (kind === 'capture' ? 31 : 5));
  const out = new Float32Array(Math.ceil((kind === 'capture' ? 0.13 : 0.1) * rate));
  if (kind === 'place') {
    contact(out, rate, 0.001, 1.3, 3600, rnd);
    strike(out, rate, 0.001, BODY, 0.8, rnd);
    strike(out, rate, 0.001, TOP, 0.7, rnd);
  } else {
    // Tek sert "çat", hemen ardından taşın oturuşu
    contact(out, rate, 0.001, 2.6, 7000, rnd);
    strike(out, rate, 0.001, CLACK, 0.85, rnd);
    contact(out, rate, 0.019, 0.8, 3800, rnd);
    strike(out, rate, 0.019, BODY, 0.7, rnd);
  }
  // Tepe seviyesini sabitle, sonu yumuşakça kapat
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const target = (kind === 'capture' ? 0.9 : 0.7) / peak;
  const fade = Math.floor(0.012 * rate);
  for (let i = 0; i < out.length; i++) out[i] *= target * Math.min(1, (out.length - 1 - i) / fade);
  return out;
}
