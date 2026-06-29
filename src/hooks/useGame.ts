import { useReducer, useCallback, useEffect } from 'react';
import type { GameConfig, GameState, EdgeId, PlayerId } from '../game/types';
import { gameReducer } from '../game/reducer';
import { createInitialState } from '../game/rules';
import { canUndo as canUndoRule } from '../game/history';
import { saveGame, loadGame, clearSavedGame } from '../game/storage';
import { validateGameState } from '../game/storage';
import { DEFAULT_CONFIG } from '../game/constants';

function getInitialState(config: GameConfig): GameState {
  const saved = loadGame();
  if (saved && validateGameState(saved) && saved.config.rows === config.rows && saved.config.cols === config.cols && saved.config.mode === config.mode) {
    return saved;
  }
  return createInitialState(config);
}

export function useGame(initialConfig: GameConfig = DEFAULT_CONFIG) {
  const [state, dispatch] = useReducer(gameReducer, initialConfig, getInitialState);

  const startGame = useCallback((config: GameConfig) => {
    clearSavedGame();
    dispatch({ type: 'START_GAME', config });
  }, []);

  const selectEdge = useCallback((edgeId: EdgeId, playerId: PlayerId) => {
    dispatch({ type: 'SELECT_EDGE', edgeId, playerId });
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const canUndoValue = canUndoRule(state);

  useEffect(() => {
    if (state.status === 'playing' || state.status === 'gameOver') {
      saveGame(state);
    }
    if (state.status === 'gameOver') {
      const timeout = setTimeout(() => {
        clearSavedGame();
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [state]);

  return { state, startGame, selectEdge, undo, reset, canUndo: canUndoValue, dispatch };
}
