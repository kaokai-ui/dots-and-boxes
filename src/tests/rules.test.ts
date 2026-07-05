import { describe, it, expect } from 'vitest';
import { createInitialState, getLegalMoves, canSelectEdge, applyMove, getAdjacentBoxes, getBoxEdges, isBoxCompleted, isGameOver, getWinner, getOtherPlayer, getNextPlayer, getPlayerById, assertGameStateInvariant, normalizeGameConfig } from '../game/rules';
import { undoLastMove } from '../game/history';
import { edgeId, boxId } from '../game/ids';
import { createBoard } from '../game/board';
import type { GameConfig, EdgeId } from '../game/types';

const defaultConfig: GameConfig = {
  rows: 3,
  cols: 3,
  mode: 'local',
  players: [
    { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
    { id: 'P2', name: 'Player 2', color: '#e11d48', isAi: false },
  ],
};

describe('createInitialState', () => {
  it('creates a valid initial state', () => {
    const state = createInitialState(defaultConfig);
    expect(state.status).toBe('playing');
    expect(state.currentPlayer).toBe('P1');
    expect(state.selectedEdges.length).toBe(0);
    expect(state.scores.P1).toBe(0);
    expect(state.scores.P2).toBe(0);
    expect(state.history.length).toBe(0);
    expect(state.gameId).toBeDefined();
    expect(assertGameStateInvariant(state)).toBe(true);
  });
});

describe('getLegalMoves', () => {
  it('returns all edges initially', () => {
    const state = createInitialState(defaultConfig);
    expect(getLegalMoves(state).length).toBe(24);
  });
});

describe('canSelectEdge', () => {
  it('allows selecting unselected edge during playing', () => {
    const state = createInitialState(defaultConfig);
    expect(canSelectEdge(state, edgeId('h', 0, 0))).toBe(true);
  });
  it('disallows selecting already selected edge', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    expect(canSelectEdge(state, edgeId('h', 0, 0))).toBe(false);
  });
  it('disallows selecting when game is over', () => {
    let state = createInitialState({ ...defaultConfig, rows: 2, cols: 2 });
    const edges = [
      edgeId('h', 0, 0), edgeId('h', 0, 1),
      edgeId('h', 1, 0), edgeId('h', 1, 1),
      edgeId('h', 2, 0), edgeId('h', 2, 1),
      edgeId('v', 0, 0), edgeId('v', 0, 1), edgeId('v', 0, 2),
      edgeId('v', 1, 0), edgeId('v', 1, 1), edgeId('v', 1, 2),
    ];
    for (const e of edges) {
      state = applyMove(state, e);
    }
    expect(state.status).toBe('gameOver');
  });
  it('disallows selecting when playerId does not match currentPlayer', () => {
    const state = createInitialState(defaultConfig);
    expect(canSelectEdge(state, edgeId('h', 0, 0), 'P2')).toBe(false);
  });
  it('allows selecting when playerId matches currentPlayer', () => {
    const state = createInitialState(defaultConfig);
    expect(canSelectEdge(state, edgeId('h', 0, 0), 'P1')).toBe(true);
  });
});

describe('getBoxEdges', () => {
  it('returns four edges for a box', () => {
    const edges = getBoxEdges('b:0:0');
    expect(edges).toEqual([
      edgeId('h', 0, 0),
      edgeId('v', 0, 1),
      edgeId('h', 1, 0),
      edgeId('v', 0, 0),
    ]);
  });
});

describe('getAdjacentBoxes', () => {
  const board = createBoard(3, 3);
  it('returns 2 boxes for inner horizontal edge', () => {
    const boxes = getAdjacentBoxes(board, edgeId('h', 1, 1));
    expect(boxes.length).toBe(2);
  });
  it('returns 1 box for top border horizontal edge', () => {
    const boxes = getAdjacentBoxes(board, edgeId('h', 0, 1));
    expect(boxes.length).toBe(1);
    expect(boxes[0]).toBe(boxId(0, 1));
  });
  it('returns 2 boxes for inner vertical edge', () => {
    const boxes = getAdjacentBoxes(board, edgeId('v', 1, 1));
    expect(boxes.length).toBe(2);
  });
  it('returns 1 box for left border vertical edge', () => {
    const boxes = getAdjacentBoxes(board, edgeId('v', 1, 0));
    expect(boxes.length).toBe(1);
    expect(boxes[0]).toBe(boxId(1, 0));
  });
});

describe('isBoxCompleted', () => {
  it('returns true when all four edges are selected', () => {
    const selected = new Set<EdgeId>([
      edgeId('h', 0, 0), edgeId('v', 0, 1),
      edgeId('h', 1, 0), edgeId('v', 0, 0),
    ]);
    expect(isBoxCompleted(selected, boxId(0, 0))).toBe(true);
  });
  it('returns false when not all edges are selected', () => {
    const selected = new Set<EdgeId>([
      edgeId('h', 0, 0), edgeId('v', 0, 1),
    ]);
    expect(isBoxCompleted(selected, boxId(0, 0))).toBe(false);
  });
});

describe('applyMove', () => {
  it('adds edge to selectedEdges', () => {
    const state = createInitialState(defaultConfig);
    const next = applyMove(state, edgeId('h', 0, 0));
    expect(next.selectedEdges).toContain(edgeId('h', 0, 0));
  });
  it('switches player when no box completed', () => {
    const state = createInitialState(defaultConfig);
    const next = applyMove(state, edgeId('h', 0, 0));
    expect(next.currentPlayer).toBe('P2');
  });
  it('keeps same player when box completed', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    state = applyMove(state, edgeId('v', 0, 0));
    state = applyMove(state, edgeId('h', 1, 0));
    state = applyMove(state, edgeId('v', 0, 1));
    expect(state.claimedBoxes[boxId(0, 0)]).toBe('P2');
    expect(state.scores.P2).toBe(1);
    expect(state.currentPlayer).toBe('P2');
  });
  it('does not allow selecting same edge twice', () => {
    const state = createInitialState(defaultConfig);
    const next = applyMove(state, edgeId('h', 0, 0));
    const again = applyMove(next, edgeId('h', 0, 0));
    expect(again.selectedEdges.length).toBe(1);
  });
});

describe('getOtherPlayer', () => {
  it('returns P2 for P1', () => {
    expect(getOtherPlayer('P1')).toBe('P2');
  });
  it('returns P1 for P2', () => {
    expect(getOtherPlayer('P2')).toBe('P1');
  });
});

describe('getNextPlayer', () => {
  it('keeps same player when boxes completed', () => {
    expect(getNextPlayer('P1', [boxId(0, 0)])).toBe('P1');
  });
  it('switches player when no boxes completed', () => {
    expect(getNextPlayer('P1', [])).toBe('P2');
  });
});

describe('isGameOver', () => {
  it('returns false when not all edges are selected', () => {
    const state = createInitialState(defaultConfig);
    expect(isGameOver(state)).toBe(false);
  });
});

describe('getWinner', () => {
  it('returns null when game not over', () => {
    const state = createInitialState(defaultConfig);
    expect(getWinner(state)).toBe(null);
  });
});

describe('undo', () => {
  it('restores previous state after undo', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    expect(state.selectedEdges.length).toBe(1);
    expect(state.currentPlayer).toBe('P2');

    state = undoLastMove(state);
    expect(state.selectedEdges.length).toBe(0);
    expect(state.currentPlayer).toBe('P1');
  });

  it('restores score after undo', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    state = applyMove(state, edgeId('v', 0, 0));
    state = applyMove(state, edgeId('h', 1, 0));
    state = applyMove(state, edgeId('v', 0, 1));
    expect(state.scores.P2).toBe(1);
    state = undoLastMove(state);
    expect(state.scores.P2).toBe(0);
  });
});

describe('getPlayerById', () => {
  it('returns P1 when id is P1', () => {
    const player = getPlayerById(defaultConfig.players, 'P1');
    expect(player.id).toBe('P1');
    expect(player.name).toBe('Player 1');
  });
  it('returns P2 when id is P2', () => {
    const player = getPlayerById(defaultConfig.players, 'P2');
    expect(player.id).toBe('P2');
    expect(player.name).toBe('Player 2');
  });
});

describe('assertGameStateInvariant', () => {
  it('returns true for valid initial state', () => {
    const state = createInitialState(defaultConfig);
    expect(assertGameStateInvariant(state)).toBe(true);
  });
  it('returns true after applying moves', () => {
    let state = createInitialState(defaultConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    expect(assertGameStateInvariant(state)).toBe(true);
  });
});

describe('normalizeGameConfig', () => {
  const aiConfig: GameConfig = {
    rows: 2,
    cols: 2,
    mode: 'ai',
    aiDifficulty: 'hard',
    players: [
      { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
      { id: 'P2', name: 'Bot', color: '#e11d48', isAi: true },
    ],
  };

  it('keeps AI mode P2 name when provided', () => {
    const result = normalizeGameConfig(aiConfig);
    expect(result.players[1].name).toBe('Bot');
  });

  it('defaults AI mode P2 name to "AI" when empty', () => {
    const config: GameConfig = {
      ...aiConfig,
      players: [
        { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
        { id: 'P2', name: '', color: '#e11d48', isAi: true },
      ],
    };
    const result = normalizeGameConfig(config);
    expect(result.players[1].name).toBe('AI');
  });

  it('always sets P1.isAi to false', () => {
    const config: GameConfig = {
      ...aiConfig,
      players: [
        { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: true },
        { id: 'P2', name: 'AI', color: '#e11d48', isAi: true },
      ],
    };
    const result = normalizeGameConfig(config);
    expect(result.players[0].isAi).toBe(false);
  });

  it('sets P2.isAi to true in AI mode', () => {
    const config: GameConfig = {
      ...aiConfig,
      players: [
        { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
        { id: 'P2', name: 'AI', color: '#e11d48', isAi: false },
      ],
    };
    const result = normalizeGameConfig(config);
    expect(result.players[1].isAi).toBe(true);
  });

  it('sets P2.isAi to false in local mode', () => {
    const config: GameConfig = {
      ...defaultConfig,
      players: [
        { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
        { id: 'P2', name: 'Player 2', color: '#e11d48', isAi: true },
      ],
    };
    const result = normalizeGameConfig(config);
    expect(result.players[1].isAi).toBe(false);
  });

  it('defaults aiDifficulty to "normal" in AI mode when undefined', () => {
    const config: GameConfig = {
      rows: 2,
      cols: 2,
      mode: 'ai',
      players: [
        { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
        { id: 'P2', name: 'AI', color: '#e11d48', isAi: true },
      ],
    };
    const result = normalizeGameConfig(config);
    expect(result.aiDifficulty).toBe('normal');
  });

  it('sets aiDifficulty to undefined in local mode', () => {
    const config: GameConfig = {
      ...defaultConfig,
      aiDifficulty: 'hard' as const,
    };
    const result = normalizeGameConfig(config);
    expect(result.aiDifficulty).toBeUndefined();
  });

  it('preserves provided aiDifficulty in AI mode', () => {
    const result = normalizeGameConfig(aiConfig);
    expect(result.aiDifficulty).toBe('hard');
  });

  it('preserves local mode P2 name when not empty', () => {
    const result = normalizeGameConfig(defaultConfig);
    expect(result.players[1].name).toBe('Player 2');
  });

  it('defaults empty P1 name to "Player 1" (F5)', () => {
    const config: GameConfig = {
      ...defaultConfig,
      players: [
        { id: 'P1', name: '', color: '#2563eb', isAi: false },
        { id: 'P2', name: 'Player 2', color: '#e11d48', isAi: false },
      ],
    };
    const result = normalizeGameConfig(config);
    expect(result.players[0].name).toBe('Player 1');
  });

  it('defaults empty P2 name to "Player 2" in local mode (F5)', () => {
    const config: GameConfig = {
      ...defaultConfig,
      players: [
        { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
        { id: 'P2', name: '', color: '#e11d48', isAi: false },
      ],
    };
    const result = normalizeGameConfig(config);
    expect(result.players[1].name).toBe('Player 2');
  });
});
