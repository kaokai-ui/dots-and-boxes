import { describe, it, expect } from 'vitest';
import { chooseAiMove, wouldCompleteBox, wouldGiveBoxToOpponent, findScoringMoves, findSafeMoves } from '../game/ai';
import { createInitialState, applyMove } from '../game/rules';
import { edgeId } from '../game/ids';
import type { GameConfig, PlayerId } from '../game/types';

const defaultConfig: GameConfig = {
  rows: 3,
  cols: 3,
  mode: 'local',
  players: [
    { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
    { id: 'P2', name: 'Player 2', color: '#e11d48', isAi: false },
  ],
};

describe('chooseAiMove', () => {
  it('returns null when no legal moves', () => {
    const state = createInitialState({ ...defaultConfig, rows: 2, cols: 2 });
    const edges = [
      edgeId('h', 0, 0), edgeId('h', 0, 1),
      edgeId('h', 1, 0), edgeId('h', 1, 1),
      edgeId('h', 2, 0), edgeId('h', 2, 1),
      edgeId('v', 0, 0), edgeId('v', 0, 1), edgeId('v', 0, 2),
      edgeId('v', 1, 0), edgeId('v', 1, 1), edgeId('v', 1, 2),
    ];
    let s = state;
    for (const e of edges) s = applyMove(s, e);
    expect(chooseAiMove(s, 'easy')).toBeNull();
    expect(chooseAiMove(s, 'normal')).toBeNull();
    expect(chooseAiMove(s, 'hard')).toBeNull();
  });

  it('returns a legal edge for easy difficulty', () => {
    const state = createInitialState(defaultConfig);
    const move = chooseAiMove(state, 'easy');
    expect(move).not.toBeNull();
    expect(state.board.horizontalEdges.concat(state.board.verticalEdges)).toContain(move);
  });

  it('returns a legal edge for normal difficulty', () => {
    const state = createInitialState(defaultConfig);
    const move = chooseAiMove(state, 'normal');
    expect(move).not.toBeNull();
  });

  it('returns a legal edge for hard difficulty', () => {
    const state = createInitialState(defaultConfig);
    const move = chooseAiMove(state, 'hard');
    expect(move).not.toBeNull();
  });

  it('hard AI opens the shortest chain when forced to sacrifice (R-H)', () => {
    // 2x2 board split into two chains: chain A = {b:0:0} (length 1),
    // chain B = {b:0:1, b:1:1, b:1:0} (length 3). No safe or scoring moves remain.
    let state = createInitialState({ ...defaultConfig, rows: 2, cols: 2 });
    const drawn = [
      edgeId('v', 0, 1),
      edgeId('h', 1, 0),
      edgeId('v', 0, 2),
      edgeId('v', 1, 2),
      edgeId('h', 2, 1),
      edgeId('v', 1, 0),
    ];
    for (const e of drawn) state = applyMove(state, e);

    expect(findScoringMoves(state).length).toBe(0);
    expect(findSafeMoves(state).length).toBe(0);

    const move = chooseAiMove(state, 'hard');
    // Opening chain A costs 1 box; any other move gives away the 3-box chain.
    expect([edgeId('h', 0, 0), edgeId('v', 0, 0)]).toContain(move);
  });

  it('normal AI completes a box when possible', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    state = applyMove(state, edgeId('v', 0, 0));
    state = applyMove(state, edgeId('h', 1, 0));

    const stateWithCurrentPlayer = { ...state, currentPlayer: 'P1' as PlayerId };
    const scoring = findScoringMoves(stateWithCurrentPlayer);
    if (scoring.length > 0) {
      const move = chooseAiMove(stateWithCurrentPlayer, 'normal');
      expect(scoring).toContain(move);
    }
  });
});

describe('wouldCompleteBox', () => {
  it('returns true when edge completes a box', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    state = applyMove(state, edgeId('v', 0, 0));
    state = applyMove(state, edgeId('h', 1, 0));

    expect(wouldCompleteBox(state, edgeId('v', 0, 1))).toBe(true);
  });

  it('returns false when edge does not complete a box', () => {
    const state = createInitialState(defaultConfig);
    expect(wouldCompleteBox(state, edgeId('h', 0, 0))).toBe(false);
  });
});

describe('wouldGiveBoxToOpponent', () => {
  it('returns true when move creates a 3-edge box', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    state = applyMove(state, edgeId('v', 0, 0));

    expect(wouldGiveBoxToOpponent(state, edgeId('h', 1, 0))).toBe(true);
  });

  it('returns false when move does not create a 3-edge box', () => {
    const state = createInitialState(defaultConfig);
    expect(wouldGiveBoxToOpponent(state, edgeId('h', 0, 0))).toBe(false);
  });
});

describe('findScoringMoves', () => {
  it('finds boxes that can be completed', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    state = applyMove(state, edgeId('v', 0, 0));
    state = applyMove(state, edgeId('h', 1, 0));

    const scoring = findScoringMoves(state);
    expect(scoring).toContain(edgeId('v', 0, 1));
  });
});

describe('findSafeMoves', () => {
  it('excludes scoring and danger moves', () => {
    const state = createInitialState(defaultConfig);
    const safe = findSafeMoves(state);
    expect(safe.length).toBeGreaterThan(0);
    for (const e of safe) {
      expect(wouldCompleteBox(state, e)).toBe(false);
      expect(wouldGiveBoxToOpponent(state, e)).toBe(false);
    }
  });
});
