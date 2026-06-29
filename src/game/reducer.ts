import type { GameState, GameConfig, GameAction } from './types';
import { createInitialState, canSelectEdge, applyMove, normalizeGameConfig } from './rules';
import { canUndo, undoLastMove, undoLastTurn } from './history';

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME': {
      return createInitialState(normalizeGameConfig(action.config));
    }
    case 'SELECT_EDGE': {
      if (!canSelectEdge(state, action.edgeId, action.playerId)) return state;
      return applyMove(state, action.edgeId);
    }
    case 'UNDO': {
      if (!canUndo(state)) return state;
      if (state.config.mode === 'ai') {
        return undoLastTurn(state);
      }
      return undoLastMove(state);
    }
    case 'RESET': {
      return createInitialState(state.config);
    }
    case 'LOAD_GAME': {
      return action.state;
    }
    case 'CHANGE_SETTINGS': {
      const newConfig: GameConfig = normalizeGameConfig({ ...state.config, ...action.config });
      if (state.status === 'setup') {
        return { ...state, config: newConfig };
      }
      return createInitialState(newConfig);
    }
    default:
      return state;
  }
}
