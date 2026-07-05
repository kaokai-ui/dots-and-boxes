import type { GameState, GameConfig, EdgeId, BoxId, PlayerId, BoardModel, MoveRecord, Player } from './types';
import { edgeId, boxId, parseEdgeId, isHorizontalEdge } from './ids';
import { createBoard, isEdgeInBoard, getAllEdges } from './board';
import { snapshotWithoutHistory } from './history';

export function generateGameId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createInitialState(config: GameConfig): GameState {
  const normalized = normalizeGameConfig(config);
  const board = createBoard(normalized.rows, normalized.cols);
  const claimedBoxes: Record<BoxId, PlayerId | null> = {};
  for (const b of board.boxes) {
    claimedBoxes[b] = null;
  }
  return {
    config: normalized,
    board,
    status: 'playing',
    currentPlayer: 'P1',
    selectedEdges: [],
    edgeOwners: {},
    claimedBoxes,
    scores: { P1: 0, P2: 0 },
    history: [],
    lastMove: null,
    gameId: generateGameId(),
  };
}

export function normalizeGameConfig(config: GameConfig): GameConfig {
  const isAiMode = config.mode === 'ai';
  const players: [Player, Player] = [
    { ...config.players[0], isAi: false, name: config.players[0].name || 'Player 1' },
    { ...config.players[1], isAi: isAiMode, name: config.players[1].name || (isAiMode ? 'AI' : 'Player 2') },
  ];
  return {
    ...config,
    aiDifficulty: isAiMode ? (config.aiDifficulty ?? 'normal') : undefined,
    players,
  };
}

export function getLegalMoves(state: GameState): EdgeId[] {
  const selectedSet = new Set(state.selectedEdges);
  return getAllEdges(state.board).filter((e) => !selectedSet.has(e));
}

export function canSelectEdge(state: GameState, edgeId: EdgeId, playerId?: PlayerId): boolean {
  if (state.status !== 'playing') return false;
  if (!isEdgeInBoard(state.board, edgeId)) return false;
  if (state.selectedEdges.includes(edgeId)) return false;
  if (playerId !== undefined && playerId !== state.currentPlayer) return false;
  return true;
}

export function getBoxEdges(boxId: string): EdgeId[] {
  const parts = boxId.split(':');
  const row = Number(parts[1]);
  const col = Number(parts[2]);
  return [
    edgeId('h', row, col),
    edgeId('v', row, col + 1),
    edgeId('h', row + 1, col),
    edgeId('v', row, col),
  ];
}

export function getAdjacentBoxes(board: BoardModel, edgeId: EdgeId): BoxId[] {
  const { row, col } = parseEdgeId(edgeId);
  const result: BoxId[] = [];

  if (isHorizontalEdge(edgeId)) {
    if (row > 0) result.push(boxId(row - 1, col));
    if (row < board.rows) result.push(boxId(row, col));
  } else {
    if (col > 0) result.push(boxId(row, col - 1));
    if (col < board.cols) result.push(boxId(row, col));
  }

  return result;
}

export function isBoxCompleted(selectedEdges: Set<EdgeId>, bId: BoxId): boolean {
  return getBoxEdges(bId).every((e) => selectedEdges.has(e));
}

export function getCompletedBoxesAfterMove(state: GameState, edgeId: EdgeId): BoxId[] {
  const newSelected = new Set(state.selectedEdges);
  newSelected.add(edgeId);

  return getAdjacentBoxes(state.board, edgeId).filter((b) => isBoxCompleted(newSelected, b));
}

export function calculateScores(claimedBoxes: Record<BoxId, PlayerId | null>): Record<PlayerId, number> {
  let P1 = 0;
  let P2 = 0;
  for (const owner of Object.values(claimedBoxes)) {
    if (owner === 'P1') P1++;
    else if (owner === 'P2') P2++;
  }
  return { P1, P2 };
}

export function getNextPlayer(currentPlayer: PlayerId, completedBoxes: BoxId[]): PlayerId {
  return completedBoxes.length > 0 ? currentPlayer : getOtherPlayer(currentPlayer);
}

export function getOtherPlayer(playerId: PlayerId): PlayerId {
  return playerId === 'P1' ? 'P2' : 'P1';
}

export function isGameOver(state: GameState): boolean {
  return state.selectedEdges.length === getAllEdges(state.board).length;
}

export function getWinner(state: GameState): PlayerId | 'draw' | null {
  if (!isGameOver(state)) return null;
  if (state.scores.P1 > state.scores.P2) return 'P1';
  if (state.scores.P2 > state.scores.P1) return 'P2';
  return 'draw';
}

export function applyMove(state: GameState, edgeId: EdgeId): GameState {
  if (state.status !== 'playing') return state;
  if (!isEdgeInBoard(state.board, edgeId)) return state;
  if (state.selectedEdges.includes(edgeId)) return state;

  const newSelectedEdges = [...state.selectedEdges, edgeId];
  const completedBoxes = getCompletedBoxesAfterMove(state, edgeId);

  const newClaimedBoxes = { ...state.claimedBoxes };
  for (const b of completedBoxes) {
    newClaimedBoxes[b] = state.currentPlayer;
  }

  const nextPlayer = getNextPlayer(state.currentPlayer, completedBoxes);
  const newScores = calculateScores(newClaimedBoxes);
  const gameOver = newSelectedEdges.length === getAllEdges(state.board).length;

  const move: MoveRecord = {
    edgeId,
    playerId: state.currentPlayer,
    completedBoxes,
    previousPlayer: state.currentPlayer,
    nextPlayer,
    createdAt: Date.now(),
  };

  const newState: GameState = {
    config: state.config,
    board: state.board,
    status: gameOver ? 'gameOver' : 'playing',
    currentPlayer: nextPlayer,
    selectedEdges: newSelectedEdges,
    edgeOwners: { ...state.edgeOwners, [edgeId]: state.currentPlayer },
    claimedBoxes: newClaimedBoxes,
    scores: newScores,
    history: [...state.history, { state: snapshotWithoutHistory(state), move }],
    lastMove: move,
    gameId: state.gameId,
  };

  return newState;
}

export function getPlayerById(players: [Player, Player], id: PlayerId): Player {
  return players[id === 'P1' ? 0 : 1];
}

export function assertGameStateInvariant(state: GameState): boolean {
  const edgeOwnerKeys = Object.keys(state.edgeOwners);
  if (edgeOwnerKeys.length !== state.selectedEdges.length) return false;
  for (const e of state.selectedEdges) {
    if (!(e in state.edgeOwners)) return false;
  }
  return true;
}
