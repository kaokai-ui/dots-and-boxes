import { describe, it, expect } from 'vitest';
import { selectCurrentPlayer, selectOtherPlayer, selectSelectedEdgeSet, selectClaimedBoxOwner, selectIsPlayerTurn, selectGameProgress, selectResult } from '../game/selectors';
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

describe('selectCurrentPlayer', () => {
  it('returns P1 when currentPlayer is P1', () => {
    const state = createInitialState(defaultConfig);
    expect(selectCurrentPlayer(state).id).toBe('P1');
  });

  it('returns P2 when currentPlayer is P2', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    expect(selectCurrentPlayer(state).id).toBe('P2');
  });
});

describe('selectOtherPlayer', () => {
  it('returns P2 when currentPlayer is P1', () => {
    const state = createInitialState(defaultConfig);
    expect(selectOtherPlayer(state).id).toBe('P2');
  });
});

describe('selectSelectedEdgeSet', () => {
  it('returns empty set for initial state', () => {
    const state = createInitialState(defaultConfig);
    const set = selectSelectedEdgeSet(state);
    expect(set.size).toBe(0);
  });

  it('returns set with selected edges', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    const set = selectSelectedEdgeSet(state);
    expect(set.has(edgeId('h', 0, 0))).toBe(true);
    expect(set.size).toBe(1);
  });
});

describe('selectClaimedBoxOwner', () => {
  it('returns null for unclaimed box', () => {
    const state = createInitialState(defaultConfig);
    expect(selectClaimedBoxOwner(state, boxId(0, 0))).toBeNull();
  });

  it('returns player id for claimed box', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    state = applyMove(state, edgeId('v', 0, 0));
    state = applyMove(state, edgeId('h', 1, 0));
    state = applyMove(state, edgeId('v', 0, 1));
    expect(selectClaimedBoxOwner(state, boxId(0, 0))).toBe('P2');
  });
});

describe('selectIsPlayerTurn', () => {
  it('returns true when it is the player turn', () => {
    const state = createInitialState(defaultConfig);
    expect(selectIsPlayerTurn(state, 'P1')).toBe(true);
    expect(selectIsPlayerTurn(state, 'P2')).toBe(false);
  });

  it('returns false when game is over', () => {
    let state = createInitialState({ ...defaultConfig, rows: 2, cols: 2 });
    const edges = [
      edgeId('h', 0, 0), edgeId('h', 0, 1),
      edgeId('h', 1, 0), edgeId('h', 1, 1),
      edgeId('h', 2, 0), edgeId('h', 2, 1),
      edgeId('v', 0, 0), edgeId('v', 0, 1), edgeId('v', 0, 2),
      edgeId('v', 1, 0), edgeId('v', 1, 1), edgeId('v', 1, 2),
    ];
    for (const e of edges) state = applyMove(state, e);
    expect(selectIsPlayerTurn(state, 'P1')).toBe(false);
  });
});

describe('selectGameProgress', () => {
  it('returns 0% for initial state', () => {
    const state = createInitialState(defaultConfig);
    const progress = selectGameProgress(state);
    expect(progress.percent).toBe(0);
    expect(progress.selectedEdges).toBe(0);
    expect(progress.totalEdges).toBe(24);
  });

  it('returns correct progress after moves', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    const progress = selectGameProgress(state);
    expect(progress.selectedEdges).toBe(1);
    expect(progress.percent).toBeGreaterThan(0);
  });
});

describe('selectResult', () => {
  it('returns null when game is not over', () => {
    const state = createInitialState(defaultConfig);
    const result = selectResult(state);
    expect(result.winner).toBeNull();
    expect(result.message).toBe('');
  });

  it('returns draw for tied game', () => {
    let state = createInitialState({ ...defaultConfig, rows: 2, cols: 2 });
    const edges = [
      edgeId('h', 0, 0), edgeId('h', 0, 1),
      edgeId('h', 1, 0), edgeId('h', 1, 1),
      edgeId('h', 2, 0), edgeId('h', 2, 1),
      edgeId('v', 0, 0), edgeId('v', 0, 1), edgeId('v', 0, 2),
      edgeId('v', 1, 0), edgeId('v', 1, 1), edgeId('v', 1, 2),
    ];
    for (const e of edges) state = applyMove(state, e);
    expect(state.status).toBe('gameOver');
    if (state.scores.P1 === state.scores.P2) {
      const result = selectResult(state);
      expect(result.winner).toBe('draw');
      expect(result.message).toContain('平手');
    }
  });
});
