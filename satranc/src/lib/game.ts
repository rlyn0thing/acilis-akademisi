/** Oyunlaştırma kuralları: seviye, görev, rozet, ustalık ve kilitler */
import { OPENINGS } from '../data';
import { cardsOf } from './theory';
import type { Day, State } from './store';

export const BASE_UNLOCKED = ['italian', 'london', 'french', 'caro'];
export const TASK_XP = 30;

export const levelOf = (xp: number) => Math.floor((1 + Math.sqrt(1 + (8 * xp) / 100)) / 2);
export const levelStart = (level: number) => (100 * level * (level - 1)) / 2;
export const levelTitle = (level: number) => ['Çaylak', 'Piyon', 'At', 'Fil', 'Kale', 'Vezir', 'Büyükusta'][Math.min(level - 1, 6)];

export const emptyDay = (): Day => ({ correct: 0, wrong: 0, solved: 0, seconds: 0, lines: 0, firstTry: 0 });

export function dailyTasks(s: State, day: Partial<Day> = {}) {
  const d = { ...emptyDay(), ...day };
  return [
    { id: 'moves', name: `${s.goal} doğru hamle oyna`, value: d.correct, target: s.goal },
    { id: 'line', name: '1 varyantı baştan sona tamamla', value: d.lines, target: 1 },
    { id: 'first', name: '5 soruyu ilk denemede çöz', value: d.firstTry, target: 5 },
  ];
}

export function openingStats(s: State, openingId: string) {
  const all = cardsOf(openingId);
  let learned = 0, strength = 0, correct = 0, wrong = 0;
  for (const c of all) {
    const r = s.cards[c.id];
    if (!r) continue;
    if (r.learned) learned++;
    strength += Math.min(r.streak, 4) / 4;
    correct += r.correct; wrong += r.wrong;
  }
  return { total: all.length, learned, learnedPct: Math.round((learned / all.length) * 100), masteryPct: Math.round((strength / all.length) * 100), correct, wrong };
}

const linesDoneIn = (s: State, openingId: string) => Object.keys(s.lines).filter((k) => k.startsWith(`${openingId}/`)).length;

export function masteryLevel(s: State, openingId: string) {
  const st = openingStats(s, openingId);
  const level = st.masteryPct >= 75 ? 4 : st.learnedPct >= 90 && st.masteryPct >= 40 ? 3 : st.learnedPct >= 50 ? 2 : linesDoneIn(s, openingId) ? 1 : 0;
  const name = ['Yeni', 'Tanıdık', 'Bilgili', 'Uzman', 'Usta'][level];
  const next = ['1 varyant tamamla', '%50 öğrenmeye ulaş', '%90 öğrenme ve %40 ustalık', '%75 ustalık', 'En üst seviye'][level];
  return { level, name, next };
}

export const isUnlocked = (s: State, id: string) =>
  !s.prefs.locks || s.unlocked.includes(id) || BASE_UNLOCKED.includes(id) || cardsOf(id).some((c) => s.cards[c.id]);
/** Her seviye atlama bir anahtar kazandırır */
export const keysLeft = (s: State) => Math.max(0, levelOf(s.xp) - 1 - s.unlocked.length);

const correctTotal = (s: State) => Object.values(s.days).reduce((a, d) => a + d.correct, 0);
const lineCount = (s: State) => Object.keys(s.lines).length;
export function bestStreak(s: State) {
  const days = Object.keys(s.days).filter((k) => s.days[k].correct + s.days[k].wrong > 0).sort();
  let best = 0, run = 0, prev = 0;
  for (const k of days) {
    const t = Date.parse(`${k}T00:00:00Z`);
    run = t - prev === 86_400_000 ? run + 1 : 1;
    prev = t;
    best = Math.max(best, run);
  }
  return best;
}

export const BADGES: { id: string; icon: string; name: string; text: string; progress: (s: State) => [number, number] }[] = [
  { id: 'first', icon: '♙', name: 'İlk Adım', text: 'İlk doğru hamleni oyna', progress: (s) => [correctTotal(s), 1] },
  { id: 'line1', icon: '♘', name: 'İlk Varyant', text: 'Bir varyantı tamamla', progress: (s) => [lineCount(s), 1] },
  { id: 'line5', icon: '♗', name: 'Teori Meraklısı', text: '5 varyant tamamla', progress: (s) => [lineCount(s), 5] },
  { id: 'line20', icon: '♖', name: 'Kütüphaneci', text: '20 varyant tamamla', progress: (s) => [lineCount(s), 20] },
  { id: 'full', icon: '♕', name: 'Tam Hakimiyet', text: 'Bir açılışın tüm varyantlarını tamamla',
    progress: (s) => OPENINGS.map((o): [number, number] => [linesDoneIn(s, o.id), o.lines.length]).sort((a, b) => b[0] / b[1] - a[0] / a[1])[0] },
  { id: 'wide', icon: '♔', name: 'Geniş Repertuvar', text: '6 farklı açılışta varyant tamamla', progress: (s) => [OPENINGS.filter((o) => linesDoneIn(s, o.id)).length, 6] },
  { id: 'hundred', icon: '⚑', name: 'Yüzlük', text: '100 doğru hamle', progress: (s) => [correctTotal(s), 100] },
  { id: 'thousand', icon: '★', name: 'Binlik', text: '1000 doğru hamle', progress: (s) => [correctTotal(s), 1000] },
  { id: 'combo', icon: '⚡', name: 'Kusursuz Seri', text: 'Arka arkaya 10 soruyu ilk denemede çöz', progress: (s) => [s.bestCombo, 10] },
  { id: 'streak3', icon: '☘', name: 'Isınma', text: '3 gün üst üste çalış', progress: (s) => [bestStreak(s), 3] },
  { id: 'streak7', icon: '☀', name: 'Bir Hafta', text: '7 gün üst üste çalış', progress: (s) => [bestStreak(s), 7] },
  { id: 'streak30', icon: '♛', name: 'Demir İrade', text: '30 gün üst üste çalış', progress: (s) => [bestStreak(s), 30] },
];
