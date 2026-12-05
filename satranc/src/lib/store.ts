import { useEffect, useSyncExternalStore } from 'react';
import { ALL_CARDS, cardById, cardsOf, type Card } from './theory';
import { applyPrefs, DEFAULT_PREFS, type Prefs } from './prefs';
import { play, setSoundPrefs } from './sound';
import { BADGES, dailyTasks, emptyDay, isUnlocked, levelOf, levelTitle, TASK_XP } from './game';
export { openingStats } from './game';

export interface Srs { learned: boolean; streak: number; ease: number; interval: number; due: number; correct: number; wrong: number }
export interface Day { correct: number; wrong: number; solved: number; seconds: number; lines: number; firstTry: number }
export interface State {
  cards: Record<string, Srs>;
  days: Record<string, Day>;
  lines: Record<string, number>;
  recent: { openingId: string; lineId: string; at: number }[];
  goal: number;
  xp: number;
  combo: number;
  bestCombo: number;
  badges: Record<string, number>;
  /** Gün → ödülü alınan görev/pozisyon anahtarları */
  claimed: Record<string, string[]>;
  unlocked: string[];
  prefs: Prefs;
}

export const LEGACY_KEY = 'acilis-akademisi-v1';
export const dataKey = (userId: string) => `${LEGACY_KEY}:${userId}`;
const DAY_MS = 86_400_000;
const empty = (): State => ({ cards: {}, days: {}, lines: {}, recent: [], goal: 20, xp: 0, combo: 0, bestCombo: 0, badges: {}, claimed: {}, unlocked: [], prefs: DEFAULT_PREFS });

export function readState(key: string): State {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const p = JSON.parse(raw);
      return { ...empty(), ...p, xp: p.xp ?? p.points ?? 0, prefs: { ...DEFAULT_PREFS, ...p.prefs, sound: { ...DEFAULT_PREFS.sound, ...p.prefs?.sound } } };
    }
  } catch { /* depolama kapalı veya bozuk: boş başla */ }
  return empty();
}

let userId: string | null = null;
let state = empty();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useStore = () => useSyncExternalStore(subscribe, () => state);

// ---- bildirimler ----
export interface Notice { id: number; title: string; text: string; icon: string }
let notices: Notice[] = [];
let noticeId = 0;
export const useNotices = () => useSyncExternalStore(subscribe, () => notices);
export const dismissNotice = (id: number) => { notices = notices.filter((n) => n.id !== id); emit(); };
function notify(icon: string, title: string, text: string) {
  const id = ++noticeId;
  notices = [...notices.slice(-2), { id, icon, title, text }];
  setTimeout(() => dismissNotice(id), 4500);
}

function applyAll() {
  setSoundPrefs(state.prefs.sound);
  if (typeof document !== 'undefined') applyPrefs(state.prefs);
}
function persist() {
  if (!userId) return;
  try { localStorage.setItem(dataKey(userId), JSON.stringify(state)); }
  catch { notify('!', 'Kaydedilemedi', 'Tarayıcı depolaması kapalı veya dolu.'); }
}

/** Kullanıcı değiştiğinde verisini yükler */
export function activate(id: string | null) {
  userId = id;
  // Çıkışta son temayı koru
  state = id ? readState(dataKey(id)) : { ...empty(), prefs: state.prefs };
  notices = [];
  applyAll();
  emit();
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Görev, rozet ve seviye ödüllerini uygular */
function reward(prev: State, next: State): State {
  let s = next;
  const k = dayKey();
  const claimed = s.claimed[k] ?? [];
  const done = dailyTasks(s, s.days[k]).filter((t) => t.value >= t.target && !claimed.includes(`task:${t.id}`));
  if (done.length) {
    s = { ...s, xp: s.xp + TASK_XP * done.length, claimed: { ...s.claimed, [k]: [...claimed, ...done.map((t) => `task:${t.id}`)] } };
    done.forEach((t) => notify('✓', 'Günlük görev tamamlandı', `${t.name} · +${TASK_XP} XP`));
    play('complete', 500);
  }
  for (const b of BADGES) {
    const [v, target] = b.progress(s);
    if (!s.badges[b.id] && v >= target) {
      s = { ...s, badges: { ...s.badges, [b.id]: Date.now() } };
      notify(b.icon, 'Yeni rozet', b.name);
    }
  }
  const level = levelOf(s.xp);
  if (level > levelOf(prev.xp)) {
    notify('▲', `Seviye ${level}: ${levelTitle(level)}`, s.prefs.locks ? 'Bir açılış anahtarı kazandın.' : 'Harika gidiyorsun.');
    play('levelup', 700);
  }
  return s;
}

function set(next: State, rewards = true) {
  const prev = state;
  state = rewards && userId ? reward(prev, next) : next;
  if (prev.prefs !== state.prefs) applyAll();
  persist();
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (userId && e.key === dataKey(userId)) { state = readState(e.key); applyAll(); emit(); }
  });
}

function bumpDay(patch: Partial<Day>) {
  const k = dayKey();
  const d = { ...emptyDay(), ...state.days[k] };
  (Object.keys(patch) as (keyof Day)[]).forEach((f) => { d[f] += patch[f]!; });
  return { ...state.days, [k]: d };
}

/** Aynı anahtar için günde bir kez XP verir */
function once(key: string, xp: number) {
  const k = dayKey();
  const list = state.claimed[k] ?? [];
  return list.includes(key) ? {} : { xp: state.xp + xp, claimed: { ...state.claimed, [k]: [...list, key] } };
}

const fresh = (): Srs => ({ learned: false, streak: 0, ease: 2.3, interval: 0, due: Date.now(), correct: 0, wrong: 0 });

/** SM-2'nin sadeleştirilmiş hali */
export function schedule(prev: Srs | undefined, ok: boolean, now = Date.now()): Srs {
  const c = { ...(prev ?? fresh()), learned: true };
  if (!ok) return { ...c, wrong: c.wrong + 1, streak: 0, interval: 0, ease: Math.max(1.3, c.ease - 0.2), due: now + 60_000 };
  c.correct += 1;
  // Zamanı gelmeden yapılan ek tekrar aralığı büyütmez
  if (c.streak > 0 && now < c.due) return c;
  c.streak += 1;
  c.interval = c.streak === 1 ? 1 : c.streak === 2 ? 3 : Math.round(c.interval * c.ease);
  c.ease = Math.min(2.8, c.ease + 0.05);
  c.due = now + c.interval * DAY_MS;
  return c;
}

/** grade=false: hamle istatistiğe işlenir ama tekrar aralığı ilerlemez (rehberli öğrenme) */
export function recordMove(cardId: string, ok: boolean, grade = true, xp = 0) {
  const prev = state.cards[cardId];
  const card = grade || !ok ? schedule(prev, ok) : { ...(prev ?? fresh()), learned: true, correct: (prev?.correct ?? 0) + 1 };
  set({ ...state, ...(ok && xp ? once(`move:${cardId}`, xp) : {}), cards: { ...state.cards, [cardId]: card }, days: bumpDay(ok ? { correct: 1 } : { wrong: 1 }), combo: ok ? state.combo : 0 });
}
export function recordSolved(xp: number, firstTry: boolean) {
  const combo = firstTry ? state.combo + 1 : 0;
  set({ ...state, xp: state.xp + xp, combo, bestCombo: Math.max(state.bestCombo, combo), days: bumpDay({ solved: 1, firstTry: firstTry ? 1 : 0 }) });
}
export const addSeconds = (s: number) => set({ ...state, days: bumpDay({ seconds: s }) }, false);
export const setGoal = (goal: number) => set({ ...state, goal });
export const setPrefs = (patch: Partial<Prefs>) => set({ ...state, prefs: { ...state.prefs, ...patch } }, false);
export const unlockOpening = (id: string) => set({ ...state, unlocked: [...state.unlocked, id] }, false);
export const resetProgress = () => set({ ...empty(), prefs: state.prefs }, false);

export function visitLine(openingId: string, lineId: string) {
  const recent = [{ openingId, lineId, at: Date.now() }, ...state.recent.filter((r) => r.openingId !== openingId || r.lineId !== lineId)].slice(0, 6);
  set({ ...state, recent }, false);
}
/** Varyant ödülü: ilk kez 50 XP, tekrarında günde bir kez 10 XP. Kazanılan XP'yi döndürür. */
export function completeLine(openingId: string, lineId: string) {
  const key = `${openingId}/${lineId}`;
  const patch = once(`line:${key}`, state.lines[key] ? 10 : 50);
  const gained = patch.xp !== undefined ? patch.xp - state.xp : 0;
  set({ ...state, ...patch, lines: { ...state.lines, [key]: Date.now() }, days: bumpDay({ lines: 1 }) });
  return gained;
}

export function totals(s: State) {
  const days = Object.values(s.days);
  const sum = (f: keyof Day) => days.reduce((a, d) => a + (d[f] ?? 0), 0);
  const mastery = Object.values(s.cards).reduce((a, r) => a + Math.min(r.streak, 4) / 4, 0);
  return { correct: sum('correct'), wrong: sum('wrong'), solved: sum('solved'), seconds: sum('seconds'), masteryPct: Math.round((mastery / ALL_CARDS.length) * 100) };
}

export function streak(s: State) {
  const active = (d: Date) => { const x = s.days[dayKey(d)]; return !!x && x.correct + x.wrong > 0; };
  const d = new Date();
  if (!active(d)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (active(d)) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/** Zorlanılan pozisyonlar öne gelir */
const hardness = (r: Srs) => (r.wrong + 1) / (r.correct + 1) + (r.streak === 0 && r.wrong > 0 ? 2 : 0);
export function dueCards(s: State, now = Date.now()): Card[] {
  return Object.entries(s.cards)
    .filter(([id, r]) => r.due <= now && cardById(id))
    .sort((a, b) => hardness(b[1]) - hardness(a[1]) || a[1].due - b[1].due)
    .map(([id]) => cardById(id)!);
}
export function hardCards(s: State, n = 8) {
  return Object.entries(s.cards).filter(([id, r]) => r.wrong > 0 && cardById(id))
    .sort((a, b) => hardness(b[1]) - hardness(a[1])).slice(0, n)
    .map(([id, r]) => ({ card: cardById(id)!, srs: r }));
}

/** Günlük antrenman: önce tekrarı gelenler, sonra en son çalışılan açılıştan yeni pozisyonlar */
export function dailyQueue(s: State, size = 12): Card[] {
  const queue = dueCards(s).slice(0, size);
  const preferred = [...new Set([...s.recent.map((r) => r.openingId), 'italian', 'french', 'london', 'caro'])];
  for (const id of preferred.filter((i) => isUnlocked(s, i))) {
    const unseen = cardsOf(id).filter((c) => !s.cards[c.id] && !queue.includes(c)).sort((a, b) => a.path.length - b.path.length);
    for (const c of unseen) { if (queue.length >= size) return queue; queue.push(c); }
  }
  return queue;
}

/** Sayfa görünür ve kullanıcı son 90 saniyede etkinse çalışma süresini sayar */
export function useStudyTimer() {
  useEffect(() => {
    let last = Date.now();
    const touch = () => { last = Date.now(); };
    const events = ['pointerdown', 'keydown', 'pointermove'] as const;
    events.forEach((e) => window.addEventListener(e, touch));
    const t = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - last < 90_000) addSeconds(5);
    }, 5000);
    return () => { clearInterval(t); events.forEach((e) => window.removeEventListener(e, touch)); };
  }, []);
}

export function formatTime(seconds: number) {
  if (seconds < 60) return `${seconds} sn`;
  const m = Math.floor(seconds / 60);
  return m < 60 ? `${m} dk` : `${Math.floor(m / 60)} sa ${m % 60} dk`;
}
