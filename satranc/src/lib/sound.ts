/** Tüm sesler Web Audio ile anlık üretilir; ses dosyası yoktur. */
import { woodSound, type WoodKind } from './wood';
import type { Prefs } from './prefs';

export type SoundName = 'move' | 'capture' | 'check' | 'castle' | 'promote' | 'correct' | 'wrong' | 'complete' | 'levelup' | 'ui';
const GROUP: Record<SoundName, 'move' | 'success' | 'ui'> = {
  move: 'move', capture: 'move', check: 'move', castle: 'move', promote: 'move',
  correct: 'success', wrong: 'success', complete: 'success', levelup: 'success', ui: 'ui',
};

let prefs: Prefs['sound'] = { master: true, volume: 0.6, move: true, success: true, ui: true };
export const setSoundPrefs = (p: Prefs['sound']) => { prefs = p; if (out) out.gain.value = p.volume * 0.8; };

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
const VARIANTS = 6;
const wood: Record<WoodKind, AudioBuffer[]> = { place: [], capture: [] };
const lastVariant: Record<WoodKind, number> = { place: -1, capture: -1 };

/** Tarayıcı politikası: ses motoru yalnızca kullanıcı etkileşimiyle açılır */
export function unlockAudio() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      const comp = ctx.createDynamicsCompressor();
      comp.connect(ctx.destination);
      out = ctx.createGain();
      out.gain.value = prefs.volume * 0.8;
      out.connect(comp);
      for (const kind of ['place', 'capture'] as const) {
        wood[kind] = Array.from({ length: VARIANTS }, (_, i) => {
          const data = woodSound(kind, ctx!.sampleRate, i + 1);
          const buffer = ctx!.createBuffer(1, data.length, ctx!.sampleRate);
          buffer.copyToChannel(data, 0);
          return buffer;
        });
      }
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { ctx = null; /* ses desteklenmiyor */ }
}

const jitter = (amount = 0.05) => 1 + (Math.random() * 2 - 1) * amount;

function envelope(at: number, peak: number, dur: number) {
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  g.connect(out!);
  return g;
}
function tone(delay: number, freq: number, dur: number, peak: number, type: OscillatorType = 'sine', glideTo?: number) {
  const at = ctx!.currentTime + delay;
  const o = ctx!.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, at + dur);
  o.connect(envelope(at, peak, dur));
  o.start(at);
  o.stop(at + dur + 0.02);
}
/** Taş sesi: aynı varyant art arda çalınmaz, hız ve seviye hafifçe değişir */
function piece(kind: WoodKind, delay = 0, level = 1) {
  let i = Math.floor(Math.random() * VARIANTS);
  if (i === lastVariant[kind]) i = (i + 1) % VARIANTS;
  lastVariant[kind] = i;
  const src = ctx!.createBufferSource();
  src.buffer = wood[kind][i];
  src.playbackRate.value = jitter(0.022);
  const g = ctx!.createGain();
  g.gain.value = level * 0.8 * jitter(0.08);
  src.connect(g).connect(out!);
  src.start(ctx!.currentTime + delay);
}

const RECIPES: Record<SoundName, () => void> = {
  move: () => piece('place'),
  capture: () => piece('capture'),
  check: () => { piece('place'); tone(0.06, 880 * jitter(0.01), 0.18, 0.16, 'triangle'); tone(0.14, 1174.7, 0.22, 0.14, 'triangle'); },
  castle: () => { piece('place'); piece('place', 0.13, 0.9); },
  promote: () => {
    piece('place');
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(0.08 + i * 0.06, f, 0.22, 0.15, 'triangle'));
  },
  correct: () => { const k = jitter(0.015); tone(0, 659.25 * k, 0.12, 0.15); tone(0.075, 987.77 * k, 0.2, 0.15); },
  wrong: () => { tone(0, 233 * jitter(0.02), 0.14, 0.16, 'sine', 196); tone(0.11, 175, 0.18, 0.13); },
  complete: () => [523.25, 659.25, 783.99, 659.25, 1046.5].forEach((f, i) => tone(i * 0.1, f, i === 4 ? 0.45 : 0.16, 0.15, 'triangle')),
  levelup: () => {
    [392, 523.25, 659.25, 783.99].forEach((f, i) => tone(i * 0.085, f, 0.16, 0.14, 'triangle'));
    [1046.5, 1318.5, 1568].forEach((f) => tone(0.36, f, 0.6, 0.08));
  },
  ui: () => tone(0, 1500 * jitter(), 0.035, 0.05),
};

const lastPlayed: Partial<Record<SoundName, number>> = {};
export function play(name: SoundName, delayMs = 0) {
  setTimeout(() => {
    // Tercih çalma anında okunur: sessize alan tıklamanın kendisi de ses çıkarmaz
    if (!prefs.master || !prefs[GROUP[name]] || !ctx || ctx.state !== 'running') return;
    const now = performance.now();
    if (now - (lastPlayed[name] ?? 0) < 70) return;
    lastPlayed[name] = now;
    RECIPES[name]();
  }, delayMs);
}
