import { useEffect, useRef } from 'react';
import type { GameAction, AiDifficulty } from '../game/types';
import { chooseAiMove } from '../game/ai';
import { canSelectEdge } from '../game/rules';

export function useAiTurn(params: {
  state: import('../game/types').GameState;
  dispatch: React.Dispatch<GameAction>;
  delayMs: number;
}) {
  const { state, dispatch, delayMs } = params;
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const aiPlayer = state.config.players.find((p) => p.isAi);
  const aiPlayerId = aiPlayer?.id;

  useEffect(() => {
    if (state.status !== 'playing') return;
    if (!aiPlayerId || aiPlayerId !== state.currentPlayer) return;

    const timeout = setTimeout(() => {
      const currentState = stateRef.current;
      const currentAi = currentState.config.players.find((p) => p.isAi);
      if (!currentAi || currentAi.id !== currentState.currentPlayer) return;

      const move = chooseAiMove(currentState, (currentState.config.aiDifficulty ?? 'normal') as AiDifficulty);
      if (move && canSelectEdge(currentState, move, currentAi.id)) {
        dispatch({ type: 'SELECT_EDGE', edgeId: move, playerId: currentAi.id });
      }
    }, delayMs);

    return () => clearTimeout(timeout);
  }, [
    state.status,
    state.currentPlayer,
    state.selectedEdges.length,
    state.gameId,
    state.config.aiDifficulty,
    aiPlayerId,
    delayMs,
    dispatch,
  ]);
}
