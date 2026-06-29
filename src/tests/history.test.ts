import { describe, it, expect } from 'vitest';
import { canUndo, undoLastMove, undoLastTurn } from '../game/history';
import { createInitialState, applyMove } from '../game/rules';
import { edgeId, boxId } from '../game/ids';
import type { GameConfig } from '../game/types';

const defaultConfig: GameConfig = {
  rows: 3,
  cols: 3,
  mode: 'local',
  players: [
    { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
    { id: 'P2', name: 'Player 2', color: '#e11d48', isAi: false },
  ],
};

function applyMoveAsCurrent(state: ReturnType<typeof createInitialState>, eId: ReturnType<typeof edgeId>) {
  return applyMove(state, eId);
}

describe('canUndo', () => {
  it('returns false when no history', () => {
    const state = createInitialState(defaultConfig);
    expect(canUndo(state)).toBe(false);
  });

  it('returns true when history exists and game is playing', () => {
    let state = createInitialState(defaultConfig);
    state = applyMoveAsCurrent(state, edgeId('h', 0, 0));
    expect(canUndo(state)).toBe(true);
  });

  it('returns true when game is over (B5 fix)', () => {
    let state = createInitialState({ ...defaultConfig, rows: 2, cols: 2 });
    const edges = [
      edgeId('h', 0, 0), edgeId('h', 0, 1),
      edgeId('h', 1, 0), edgeId('h', 1, 1),
      edgeId('h', 2, 0), edgeId('h', 2, 1),
      edgeId('v', 0, 0), edgeId('v', 0, 1), edgeId('v', 0, 2),
      edgeId('v', 1, 0), edgeId('v', 1, 1), edgeId('v', 1, 2),
    ];
    for (const e of edges) state = applyMoveAsCurrent(state, e);
    expect(canUndo(state)).toBe(true);
  });
});

describe('undoLastMove', () => {
  it('undoes a single move', () => {
    let state = createInitialState(defaultConfig);
    state = applyMoveAsCurrent(state, edgeId('h', 0, 0));
    expect(state.selectedEdges.length).toBe(1);

    state = undoLastMove(state);
    expect(state.selectedEdges.length).toBe(0);
    expect(state.currentPlayer).toBe('P1');
  });

  it('undoes a box completion and restores scores', () => {
    let state = createInitialState(defaultConfig);
    state = applyMoveAsCurrent(state, edgeId('h', 0, 0));
    state = applyMoveAsCurrent(state, edgeId('v', 0, 0));
    state = applyMoveAsCurrent(state, edgeId('h', 1, 0));
    state = applyMoveAsCurrent(state, edgeId('v', 0, 1));
    expect(state.scores.P2).toBe(1);

    state = undoLastMove(state);
    expect(state.scores.P2).toBe(0);
    expect(state.claimedBoxes[boxId(0, 0)]).toBeNull();
  });

  it('returns same state when no history', () => {
    const state = createInitialState(defaultConfig);
    const result = undoLastMove(state);
    expect(result).toBe(state);
  });
});

describe('undoLastTurn', () => {
  it('undoes two moves when last two are by different players (AI mode)', () => {
    const aiConfig: GameConfig = {
      ...defaultConfig,
      mode: 'ai',
      players: [
        { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
        { id: 'P2', name: 'AI', color: '#e11d48', isAi: true },
      ],
    };
    let state = createInitialState(aiConfig);
    state = applyMoveAsCurrent(state, edgeId('h', 0, 0));
    expect(state.currentPlayer).toBe('P2');
    state = applyMoveAsCurrent(state, edgeId('v', 0, 0));
    expect(state.selectedEdges.length).toBe(2);

    state = undoLastTurn(state);
    expect(state.selectedEdges.length).toBe(0);
  });

  it('undoes AI chain until human move is removed (B6 fix)', () => {
    const aiConfig: GameConfig = {
      ...defaultConfig,
      mode: 'ai',
      players: [
        { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
        { id: 'P2', name: 'AI', color: '#e11d48', isAi: true },
      ],
    };
    let state = createInitialState(aiConfig);
    state = applyMoveAsCurrent(state, edgeId('h', 0, 0));
    expect(state.currentPlayer).toBe('P2');
    state = applyMoveAsCurrent(state, edgeId('v', 0, 0));
    expect(state.selectedEdges.length).toBe(2);

    const undone = undoLastTurn(state);
    expect(undone.selectedEdges.length).toBe(0);
  });

  it('undoes AI consecutive scoring moves back to before human move (B6 fix)', () => {
    const aiConfig: GameConfig = {
      ...defaultConfig,
      mode: 'ai',
      players: [
        { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
        { id: 'P2', name: 'AI', color: '#e11d48', isAi: true },
      ],
    };
    let state = createInitialState(aiConfig);
    state = applyMoveAsCurrent(state, edgeId('h', 0, 0));
    state = applyMoveAsCurrent(state, edgeId('v', 0, 0));
    state = applyMoveAsCurrent(state, edgeId('h', 1, 0));
    state = applyMoveAsCurrent(state, edgeId('v', 0, 1));
    expect(state.scores.P2).toBe(1);
    expect(state.currentPlayer).toBe('P2');

    state = applyMoveAsCurrent(state, edgeId('h', 0, 1));

    const undone = undoLastTurn(state);
    expect(undone.selectedEdges.length).toBe(2);
    expect(undone.currentPlayer).toBe('P1');
  });

  it('undoes one move when consecutive moves by same player (box completed)', () => {
    let state = createInitialState(defaultConfig);
    // Build towards completing b:0:0 which needs h:0:0, v:0:1, h:1:0, v:0:0
    state = applyMoveAsCurrent(state, edgeId('h', 0, 0)); // P1 → P2
    state = applyMoveAsCurrent(state, edgeId('v', 0, 1)); // P2 → P1
    state = applyMoveAsCurrent(state, edgeId('h', 1, 0)); // P1 → P2
    state = applyMoveAsCurrent(state, edgeId('v', 0, 0)); // P2 → P2 (completes b:0:0)
    expect(state.currentPlayer).toBe('P2');
    expect(state.scores.P2).toBe(1);
    const afterBox = state.selectedEdges.length;

    // P2 makes another move (same player consecutive)
    state = applyMoveAsCurrent(state, edgeId('h', 0, 1));
    expect(state.currentPlayer).toBe('P1');

    // undoLastTurn: last two moves are both by P2, so only undoes one
    const undone = undoLastTurn(state);
    expect(undone.selectedEdges.length).toBe(afterBox);
  });

  it('undoes single move when only one in history', () => {
    let state = createInitialState(defaultConfig);
    state = applyMoveAsCurrent(state, edgeId('h', 0, 0));
    const undone = undoLastTurn(state);
    expect(undone.selectedEdges.length).toBe(0);
  });
});
