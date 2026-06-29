import type { GameConfig } from './types';

export const DEFAULT_CONFIG: GameConfig = {
  rows: 4,
  cols: 4,
  mode: 'ai',
  aiDifficulty: 'hard',
  players: [
    { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
    { id: 'P2', name: 'AI', color: '#e11d48', isAi: true },
  ],
};
