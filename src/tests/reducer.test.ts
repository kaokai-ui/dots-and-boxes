import { describe, it, expect } from 'vitest';
import { gameReducer } from '../game/reducer';
import { createInitialState } from '../game/rules';
import { edgeId } from '../game/ids';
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

describe('gameReducer', () => {
  describe('START_GAME', () => {
    it('creates a new initial state with given config', () => {
      const state = createInitialState(defaultConfig);
      const newConfig = { ...defaultConfig, rows: 2, cols: 2 };
      const next = gameReducer(state, { type: 'START_GAME', config: newConfig });
      expect(next.board.rows).toBe(2);
      expect(next.board.cols).toBe(2);
      expect(next.selectedEdges.length).toBe(0);
      expect(next.currentPlayer).toBe('P1');
      expect(next.gameId).toBeDefined();
    });
  });

  describe('SELECT_EDGE', () => {
    it('applies a move when edge is legal and playerId matches', () => {
      const state = createInitialState(defaultConfig);
      const next = gameReducer(state, { type: 'SELECT_EDGE', edgeId: edgeId('h', 0, 0), playerId: 'P1' });
      expect(next.selectedEdges).toContain(edgeId('h', 0, 0));
      expect(next.currentPlayer).toBe('P2');
    });

    it('rejects move when playerId does not match currentPlayer', () => {
      const state = createInitialState(defaultConfig);
      const next = gameReducer(state, { type: 'SELECT_EDGE', edgeId: edgeId('h', 0, 0), playerId: 'P2' });
      expect(next).toBe(state);
    });

    it('returns same state when edge is already selected', () => {
      const state = createInitialState(defaultConfig);
      const next = gameReducer(state, { type: 'SELECT_EDGE', edgeId: edgeId('h', 0, 0), playerId: 'P1' });
      const again = gameReducer(next, { type: 'SELECT_EDGE', edgeId: edgeId('h', 0, 0), playerId: 'P2' });
      expect(again.selectedEdges.length).toBe(next.selectedEdges.length);
    });

    it('returns same state when game is over', () => {
      let state = createInitialState({ ...defaultConfig, rows: 2, cols: 2 });
      const edges = [
        edgeId('h', 0, 0), edgeId('h', 0, 1),
        edgeId('v', 0, 0), edgeId('v', 0, 1),
        edgeId('v', 0, 2), edgeId('v', 1, 0),
        edgeId('v', 1, 1), edgeId('v', 1, 2),
        edgeId('h', 1, 0), edgeId('h', 1, 1),
        edgeId('h', 2, 0), edgeId('h', 2, 1),
      ];
      let currentPlayer: 'P1' | 'P2' = 'P1';
      for (const e of edges) {
        state = gameReducer(state, { type: 'SELECT_EDGE', edgeId: e, playerId: currentPlayer });
        currentPlayer = currentPlayer === 'P1' ? 'P2' : 'P1';
      }
      const again = gameReducer(state, { type: 'SELECT_EDGE', edgeId: edgeId('h', 0, 0), playerId: 'P1' });
      expect(again).toBe(state);
    });
  });

  describe('UNDO', () => {
    it('undoes last move in local mode', () => {
      const state = createInitialState(defaultConfig);
      const after = gameReducer(state, { type: 'SELECT_EDGE', edgeId: edgeId('h', 0, 0), playerId: 'P1' });
      const undone = gameReducer(after, { type: 'UNDO' });
      expect(undone.selectedEdges.length).toBe(0);
    });

    it('undoes last turn in ai mode', () => {
      const aiConfig: GameConfig = {
        ...defaultConfig,
        mode: 'ai',
        players: [
          { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
          { id: 'P2', name: 'AI', color: '#e11d48', isAi: true },
        ],
      };
      let state = createInitialState(aiConfig);
      state = gameReducer(state, { type: 'SELECT_EDGE', edgeId: edgeId('h', 0, 0), playerId: 'P1' });
      state = gameReducer(state, { type: 'SELECT_EDGE', edgeId: edgeId('v', 0, 0), playerId: 'P2' });
      expect(state.selectedEdges.length).toBe(2);

      const undone = gameReducer(state, { type: 'UNDO' });
      expect(undone.selectedEdges.length).toBe(0);
    });

    it('returns same state when nothing to undo', () => {
      const state = createInitialState(defaultConfig);
      const result = gameReducer(state, { type: 'UNDO' });
      expect(result).toBe(state);
    });
  });

  describe('RESET', () => {
    it('resets to initial state with same config', () => {
      const state = createInitialState(defaultConfig);
      const after = gameReducer(state, { type: 'SELECT_EDGE', edgeId: edgeId('h', 0, 0), playerId: 'P1' });
      const reset = gameReducer(after, { type: 'RESET' });
      expect(reset.selectedEdges.length).toBe(0);
      expect(reset.config).toEqual(defaultConfig);
    });
  });

  describe('CHANGE_SETTINGS', () => {
    it('changes config and resets game', () => {
      const state = createInitialState(defaultConfig);
      const after = gameReducer(state, { type: 'SELECT_EDGE', edgeId: edgeId('h', 0, 0), playerId: 'P1' });
      const changed = gameReducer(after, { type: 'CHANGE_SETTINGS', config: { rows: 2 } });
      expect(changed.board.rows).toBe(2);
      expect(changed.selectedEdges.length).toBe(0);
    });
  });
});
