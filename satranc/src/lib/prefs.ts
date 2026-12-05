export interface Prefs {
  theme: ThemeId; board: BoardId; pieces: PieceId; accent: AccentId;
  font: 'sm' | 'md' | 'lg' | 'xl'; anim: 'full' | 'low' | 'off'; locks: boolean;
  sound: { master: boolean; volume: number; move: boolean; success: boolean; ui: boolean };
}

export const THEMES = {
  dark: { name: 'Dark', light: false, bg: '#15171a', card: '#1f2328', card2: '#272c33', line: '#343a43', text: '#e8eaed', muted: '#9aa3ae' },
  light: { name: 'Light', light: true, bg: '#e9ecf0', card: '#ffffff', card2: '#f2f4f6', line: '#d2d7de', text: '#171a1f', muted: '#535c69' },
  midnight: { name: 'Midnight', light: false, bg: '#0f1226', card: '#181c36', card2: '#212647', line: '#333a66', text: '#e7e9f7', muted: '#9da3c7' },
  amoled: { name: 'AMOLED Black', light: false, bg: '#000000', card: '#0b0c0d', card2: '#141618', line: '#272a2e', text: '#eceef0', muted: '#959ca5' },
  forest: { name: 'Forest', light: false, bg: '#0f1913', card: '#17251c', card2: '#1f3126', line: '#32493a', text: '#e6efe8', muted: '#98ad9f' },
  ocean: { name: 'Ocean', light: false, bg: '#0a1920', card: '#11262f', card2: '#18323e', line: '#284856', text: '#e4f0f4', muted: '#92adb8' },
};
export type ThemeId = keyof typeof THEMES;

export const ACCENTS = {
  green: { name: 'Yeşil', dark: '#4ade80', light: '#15803d' },
  blue: { name: 'Mavi', dark: '#60a5fa', light: '#1d4ed8' },
  violet: { name: 'Mor', dark: '#b197fc', light: '#6d28d9' },
  amber: { name: 'Kehribar', dark: '#fbbf24', light: '#a14f06' },
  rose: { name: 'Gül', dark: '#fb7185', light: '#be123c' },
  teal: { name: 'Turkuaz', dark: '#2dd4bf', light: '#0f766e' },
};
export type AccentId = keyof typeof ACCENTS;

export const BOARDS = {
  slate: { name: 'Arduvaz', light: '#b4b9c1', dark: '#4a515c' },
  mono: { name: 'Siyah-Beyaz', light: '#cfd1d4', dark: '#35383d' },
  green: { name: 'Turnuva Yeşili', light: '#cdd2b8', dark: '#5f7f4c' },
  wood: { name: 'Ceviz', light: '#d9bd92', dark: '#8a5a38' },
  ocean: { name: 'Okyanus', light: '#b7ccd6', dark: '#3d6a80' },
  plum: { name: 'Erik', light: '#c8bfd4', dark: '#655279' },
};
export type BoardId = keyof typeof BOARDS;

export const PIECE_SETS = { classic: 'Klasik', ivory: 'Fildişi & Abanoz', geo: 'Geometrik', letter: 'Harfli' };
export type PieceId = keyof typeof PIECE_SETS;

export const DEFAULT_PREFS: Prefs = {
  theme: 'dark', board: 'slate', pieces: 'classic', accent: 'green', font: 'md', anim: 'full', locks: true,
  sound: { master: true, volume: 0.6, move: true, success: true, ui: true },
};

/** Tercihleri anında belgeye uygular */
export function applyPrefs(p: Prefs) {
  const root = document.documentElement;
  const t = THEMES[p.theme] ?? THEMES.dark;
  const accent = (ACCENTS[p.accent] ?? ACCENTS.green)[t.light ? 'light' : 'dark'];
  const vars: Record<string, string> = {
    bg: t.bg, card: t.card, card2: t.card2, line: t.line, text: t.text, muted: t.muted,
    accent, ink: t.light ? '#ffffff' : '#08130c', danger: t.light ? '#c62828' : '#f87171', warn: t.light ? '#8f5b00' : '#fbbf24',
  };
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(`--color-${k}`, v);
  root.style.colorScheme = t.light ? 'light' : 'dark';
  root.style.fontSize = { sm: '14px', md: '16px', lg: '17.5px', xl: '19px' }[p.font];
  root.dataset.anim = p.anim;
}
