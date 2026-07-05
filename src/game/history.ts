import type { GameState, GameSnapshot } from './types';

export function snapshotWithoutHistory(state: GameState): GameSnapshot {
  const { history: _history, ...snapshot } = state;
  void _history;
  return snapshot;
}

export function canUndo(state: GameState): boolean {
  return state.history.length > 0;
}

export function undoLastMove(state: GameState): GameState {
  if (state.history.length === 0) return state;

  const lastIndex = state.history.length - 1;
  const { state: prevState } = state.history[lastIndex];
  const remaining = state.history.slice(0, lastIndex);

  return {
    ...prevState,
    history: remaining,
    lastMove: remaining.length > 0 ? remaining[remaining.length - 1].move : null,
    status: 'playing',
  };
}

export function undoLastTurn(state: GameState): GameState {
  if (state.config.mode !== 'ai') return undoLastMove(state);

  const humanPlayer = state.config.players.find((p) => !p.isAi);
  let current = state;
  while (current.history.length > 0) {
    const lastEntry = current.history[current.history.length - 1];
    current = undoLastMove(current);
    if (humanPlayer && lastEntry.move.playerId === humanPlayer.id) {
      break;
    }
  }
  return current;
}
