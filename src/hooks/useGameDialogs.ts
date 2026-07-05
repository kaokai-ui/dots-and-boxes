import { useState, useCallback } from 'react';
import type { GameState } from '../game/types';

export function useGameDialogs(state: GameState) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [acknowledgedGameId, setAcknowledgedGameId] = useState<string | null>(null);

  const gameOverDialogOpen = state.status === 'gameOver' && acknowledgedGameId !== state.gameId;

  const openSettings = useCallback(() => {
    setSettingsOpen(true);
  }, []);

  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);

  const closeGameOver = useCallback(() => {
    setAcknowledgedGameId(state.gameId);
  }, [state.gameId]);

  const resetGameOverAck = useCallback(() => {
    setAcknowledgedGameId(null);
  }, []);

  return {
    settingsOpen,
    gameOverDialogOpen,
    openSettings,
    closeSettings,
    closeGameOver,
    resetGameOverAck,
  };
}
