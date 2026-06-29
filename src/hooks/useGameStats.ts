import { useEffect, useRef } from 'react';
import type { GameState } from '../game/types';
import { loadStats, saveStats } from '../game/storage';

export function useGameStats(state: GameState, vibrationEnabled: boolean) {
  const statsRecordedRef = useRef<string | null>(null);

  useEffect(() => {
    const saved = loadStats();
    if (!saved) {
      saveStats({ version: 1, P1: 0, P2: 0, draw: 0, total: 0 });
    }
  }, []);

  useEffect(() => {
    if (state.status === 'gameOver') {
      const key = state.gameId;
      if (statsRecordedRef.current !== key) {
        statsRecordedRef.current = key;
        const stats = loadStats();
        if (stats) {
          if (state.scores.P1 > state.scores.P2) stats.P1++;
          else if (state.scores.P2 > state.scores.P1) stats.P2++;
          else stats.draw++;
          stats.total++;
          saveStats(stats);
        }
      }
      if (navigator.vibrate && vibrationEnabled) {
        navigator.vibrate(200);
      }
    }
  }, [state.status, state.scores.P1, state.scores.P2, vibrationEnabled, state.gameId]);
}
