import type { GameState, PlayerId, EdgeId, BoxId } from './types';
import { getWinner, getPlayerById } from './rules';

export function selectCurrentPlayer(state: GameState) {
  return getPlayerById(state.config.players, state.currentPlayer);
}

export function selectOtherPlayer(state: GameState) {
  const otherId: PlayerId = state.currentPlayer === 'P1' ? 'P2' : 'P1';
  return getPlayerById(state.config.players, otherId);
}

export function selectSelectedEdgeSet(state: GameState): Set<EdgeId> {
  return new Set(state.selectedEdges);
}

export function selectClaimedBoxOwner(state: GameState, boxId: BoxId): PlayerId | null {
  return state.claimedBoxes[boxId] ?? null;
}

export function selectIsPlayerTurn(state: GameState, playerId: PlayerId): boolean {
  return state.status === 'playing' && state.currentPlayer === playerId;
}

export function selectGameProgress(state: GameState): { selectedEdges: number; totalEdges: number; percent: number } {
  const totalEdges = state.board.horizontalEdges.length + state.board.verticalEdges.length;
  const selectedEdges = state.selectedEdges.length;
  const percent = totalEdges > 0 ? Math.round((selectedEdges / totalEdges) * 100) : 0;
  return { selectedEdges, totalEdges, percent };
}

export function selectResult(state: GameState): { winner: PlayerId | 'draw' | null; message: string } {
  if (state.status !== 'gameOver') return { winner: null, message: '' };

  const winner = getWinner(state);
  if (winner === 'draw') {
    return { winner: 'draw', message: '平手！' };
  }
  if (winner === null) {
    return { winner: null, message: '' };
  }
  const player = getPlayerById(state.config.players, winner as PlayerId);
  return { winner, message: `${player.name} 獲勝！` };
}
