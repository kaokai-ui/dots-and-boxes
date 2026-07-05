import type { GameConfig } from './types';

export const PLAYER_COLORS = {
  P1: '#2563eb',
  P2: '#e11d48',
} as const;

export const DEFAULT_CONFIG: GameConfig = {
  rows: 4,
  cols: 4,
  mode: 'ai',
  aiDifficulty: 'hard',
  players: [
    { id: 'P1', name: 'Player 1', color: PLAYER_COLORS.P1, isAi: false },
    { id: 'P2', name: 'AI', color: PLAYER_COLORS.P2, isAi: true },
  ],
};
