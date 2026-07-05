import { useEffect, useRef } from 'react';
import type { GameState, GameStats } from '../game/types';
import { loadStats, saveStats } from '../game/storage';

const EMPTY_STATS: GameStats = { version: 1, P1: 0, P2: 0, draw: 0, total: 0 };

export function useGameStats(state: GameState, vibrationEnabled: boolean) {
  const statsRecordedRef = useRef<string | null>(null);

  useEffect(() => {
    if (state.status !== 'gameOver') return;
    if (statsRecordedRef.current === state.gameId) return;
    statsRecordedRef.current = state.gameId;

    const stats = loadStats() ?? { ...EMPTY_STATS };
    if (state.scores.P1 > state.scores.P2) stats.P1++;
    else if (state.scores.P2 > state.scores.P1) stats.P2++;
    else stats.draw++;
    stats.total++;
    saveStats(stats);

    if (navigator.vibrate && vibrationEnabled) {
      navigator.vibrate(200);
    }
  }, [state.status, state.scores.P1, state.scores.P2, vibrationEnabled, state.gameId]);
}
