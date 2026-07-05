import type { GameState, EdgeId } from './types';
import { getLegalMoves, getCompletedBoxesAfterMove, getAdjacentBoxes, getBoxEdges } from './rules';

export function wouldCompleteBox(state: GameState, edgeId: EdgeId): boolean {
  return getCompletedBoxesAfterMove(state, edgeId).length > 0;
}

export function wouldGiveBoxToOpponent(state: GameState, edgeId: EdgeId): boolean {
  const selectedSet = new Set(state.selectedEdges);
  selectedSet.add(edgeId);

  const adjacent = getAdjacentBoxes(state.board, edgeId);
  for (const b of adjacent) {
    const edges = getBoxEdges(b);
    const drawn = edges.filter((e) => selectedSet.has(e)).length;
    if (drawn === 3) return true;
  }
  return false;
}

export function findScoringMoves(state: GameState): EdgeId[] {
  return getLegalMoves(state).filter((e) => wouldCompleteBox(state, e));
}

export function findSafeMoves(state: GameState): EdgeId[] {
  return getLegalMoves(state).filter(
    (e) => !wouldCompleteBox(state, e) && !wouldGiveBoxToOpponent(state, e),
  );
}

export function chooseRandomMove(state: GameState): EdgeId | null {
  const legal = getLegalMoves(state);
  if (legal.length === 0) return null;
  return legal[Math.floor(Math.random() * legal.length)];
}

function chooseNormalMove(state: GameState): EdgeId | null {
  const scoring = findScoringMoves(state);
  if (scoring.length > 0) return scoring[0];

  const safe = findSafeMoves(state);
  if (safe.length > 0) return safe[Math.floor(Math.random() * safe.length)];

  return chooseRandomMove(state);
}

function chooseHardMove(state: GameState): EdgeId | null {
  const scoring = findScoringMoves(state);
  if (scoring.length > 0) return scoring[0];

  const safe = findSafeMoves(state);
  if (safe.length > 0) return doubleCrossStrategy(state, safe);

  return chooseSacrificeMove(state) ?? chooseRandomMove(state);
}

function chooseSacrificeMove(state: GameState): EdgeId | null {
  const selectedSet = new Set(state.selectedEdges);
  const moves = getLegalMoves(state);

  let bestMove: EdgeId | null = null;
  let bestCost = Infinity;

  for (const edge of moves) {
    let cost = 0;
    for (const b of getAdjacentBoxes(state.board, edge)) {
      const drawnAfter = getBoxEdges(b).filter((e) => selectedSet.has(e) || e === edge).length;
      if (drawnAfter === 3) {
        cost = Math.max(cost, countChainLength(state, b, new Set(), selectedSet));
      }
    }
    if (cost < bestCost) {
      bestCost = cost;
      bestMove = edge;
    }
  }

  return bestMove;
}

function countChainLength(state: GameState, startBox: string, visited: Set<string>, selectedSet: Set<EdgeId>): number {
  if (visited.has(startBox)) return 0;
  visited.add(startBox);

  const edges = getBoxEdges(startBox);
  const openEdges = edges.filter((e) => !selectedSet.has(e));
  if (openEdges.length !== 2) return 1;

  let chainLength = 1;
  for (const edge of openEdges) {
    const adjacent = getAdjacentBoxes(state.board, edge);
    for (const b of adjacent) {
      if (b !== startBox && !visited.has(b)) {
        const bEdges = getBoxEdges(b);
        const bOpen = bEdges.filter((e) => !selectedSet.has(e)).length;
        if (bOpen === 2) {
          chainLength += countChainLength(state, b, visited, selectedSet);
        }
      }
    }
  }
  return chainLength;
}

function doubleCrossStrategy(state: GameState, safeMoves: EdgeId[]): EdgeId | null {
  const selectedSet = new Set(state.selectedEdges);

  let bestMove: EdgeId | null = null;
  let minChainLength = Infinity;

  for (const edge of safeMoves) {
    const adjacent = getAdjacentBoxes(state.board, edge);
    let maxAdjacentChain = 0;

    for (const b of adjacent) {
      const edges = getBoxEdges(b);
      const drawn = edges.filter((e) => selectedSet.has(e) || e === edge).length;
      if (drawn === 2) {
        const tempSelected = new Set(selectedSet);
        tempSelected.add(edge);
        const chainLen = countChainLength(state, b, new Set(), tempSelected);
        maxAdjacentChain = Math.max(maxAdjacentChain, chainLen);
      }
    }

    if (maxAdjacentChain > 0 && maxAdjacentChain < minChainLength) {
      minChainLength = maxAdjacentChain;
      bestMove = edge;
    }
  }

  if (bestMove) return bestMove;

  for (const edge of safeMoves) {
    const adjacent = getAdjacentBoxes(state.board, edge);
    const hasChain = adjacent.some((b) => {
      const edges = getBoxEdges(b);
      const drawn = edges.filter((e) => selectedSet.has(e) || e === edge).length;
      return drawn === 2;
    });
    if (!hasChain) return edge;
  }

  return safeMoves[Math.floor(Math.random() * safeMoves.length)];
}

export function chooseAiMove(state: GameState, difficulty: 'easy' | 'normal' | 'hard'): EdgeId | null {
  const legal = getLegalMoves(state);
  if (legal.length === 0) return null;

  switch (difficulty) {
    case 'easy':
      return chooseRandomMove(state);
    case 'normal':
      return chooseNormalMove(state);
    case 'hard':
      return chooseHardMove(state);
    default:
      return chooseRandomMove(state);
  }
}
