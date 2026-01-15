export interface Student {
  id: string;
  name: string;
  score: number; // Represents the Total Score
  subjects: { name: string; score: number }[]; // Breakdown of scores
  rank?: number;
}

export type GameMode = 'piggy' | 'bars' | 'planes';

export type GameState = 'setup' | 'ready' | 'racing' | 'finished';