export type Side = 'w' | 'b';
export type Level = 1 | 2 | 3;

export interface MoveNote { san: string; text: string }

export interface Ply {
  san: string;
  /** Hamle neden oynanıyor */
  why: string;
  /** Stratejik amaç */
  aim: string;
  /** Rakibin olası cevapları */
  replies: MoveNote[];
  /** Bu pozisyonda sık yapılan yanlış hamleler */
  bad: MoveNote[];
}

export interface Line { id: string; name: string; level: Level; summary: string; plies: Ply[] }

export interface Opening {
  id: string;
  name: string;
  eco: string;
  side: Side;
  tagline: string;
  goal: string;
  ideas: string[];
  pros: string[];
  cons: string[];
  mistakes: string[];
  plans: string[];
  keyMoves: MoveNote[];
  lines: Line[];
}
