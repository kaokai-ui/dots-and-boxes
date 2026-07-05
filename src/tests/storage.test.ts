import { describe, it, expect, beforeEach } from 'vitest';
import { saveGame, loadGame, clearSavedGame, saveSettings, loadSettings, clearSettings, saveStats, loadStats, serializeGame, deserializeGame, validateGameState, migratePersistedGame } from '../game/storage';
import { createInitialState } from '../game/rules';
import { edgeId } from '../game/ids';
import type { GameConfig, PersistedGame } from '../game/types';

const defaultConfig: GameConfig = {
  rows: 3,
  cols: 3,
  mode: 'local',
  players: [
    { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
    { id: 'P2', name: 'Player 2', color: '#e11d48', isAi: false },
  ],
};

describe('game storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('saveGame / loadGame', () => {
    it('saves and loads game state', () => {
      const state = createInitialState(defaultConfig);
      saveGame(state);
      const loaded = loadGame();
      expect(loaded).not.toBeNull();
      expect(loaded!.config.rows).toBe(3);
      expect(loaded!.currentPlayer).toBe('P1');
    });

    it('returns null when no game saved', () => {
      expect(loadGame()).toBeNull();
    });
  });

  describe('clearSavedGame', () => {
    it('removes saved game', () => {
      const state = createInitialState(defaultConfig);
      saveGame(state);
      clearSavedGame();
      expect(loadGame()).toBeNull();
    });
  });

  describe('serializeGame / deserializeGame', () => {
    it('serializes and deserializes game state', () => {
      const state = createInitialState(defaultConfig);
      const json = serializeGame(state);
      const loaded = deserializeGame(json);
      expect(loaded).not.toBeNull();
      expect(loaded!.config.rows).toBe(3);
    });

    it('returns null for invalid JSON', () => {
      expect(deserializeGame('not-json')).toBeNull();
    });

    it('returns null for wrong version', () => {
      expect(deserializeGame('{"version":2,"state":{}}')).toBeNull();
    });
  });
});

describe('settings storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('saveSettings / loadSettings', () => {
    it('saves and loads settings', () => {
      saveSettings({ rows: 2 }, true, false);
      const loaded = loadSettings();
      expect(loaded).not.toBeNull();
      expect(loaded!.config.rows).toBe(2);
      expect(loaded!.soundEnabled).toBe(true);
      expect(loaded!.vibrationEnabled).toBe(false);
    });

    it('returns null when no settings saved', () => {
      expect(loadSettings()).toBeNull();
    });
  });

  describe('clearSettings', () => {
    it('removes saved settings', () => {
      saveSettings({}, true, true);
      clearSettings();
      expect(loadSettings()).toBeNull();
    });
  });
});

describe('stats storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('saveStats / loadStats', () => {
    it('saves and loads stats', () => {
      const stats = { version: 1 as const, P1: 5, P2: 3, draw: 1, total: 9 };
      saveStats(stats);
      const loaded = loadStats();
      expect(loaded).not.toBeNull();
      expect(loaded!.P1).toBe(5);
      expect(loaded!.total).toBe(9);
    });

    it('returns null when no stats saved', () => {
      expect(loadStats()).toBeNull();
    });
  });
});

describe('validateGameState', () => {
  it('returns true for a valid game state', () => {
    const state = createInitialState(defaultConfig);
    expect(validateGameState(state)).toBe(true);
  });

  it('returns false for null', () => {
    expect(validateGameState(null)).toBe(false);
  });

  it('returns false for missing config', () => {
    const state = createInitialState(defaultConfig);
    const { config: _config, ...bad } = state;
    void _config;
    expect(validateGameState(bad)).toBe(false);
  });

  it('returns false for missing board', () => {
    const state = createInitialState(defaultConfig);
    const { board: _board, ...bad } = state;
    void _board;
    expect(validateGameState(bad)).toBe(false);
  });

  it('returns false for mismatched board/config rows', () => {
    const state = createInitialState(defaultConfig);
    const bad = { ...state, board: { ...state.board, rows: 99 } };
    expect(validateGameState(bad)).toBe(false);
  });

  it('returns false for invalid mode value', () => {
    const state = createInitialState(defaultConfig);
    const bad = { ...state, config: { ...state.config, mode: 'pvp' } };
    expect(validateGameState(bad)).toBe(false);
  });

  it('returns false for AI mode without isAi player', () => {
    const state = createInitialState(defaultConfig);
    const bad = { ...state, config: { ...state.config, mode: 'ai' } };
    expect(validateGameState(bad)).toBe(false);
  });

  it('returns false for local mode with isAi player', () => {
    const aiConfig: GameConfig = {
      rows: 3, cols: 3, mode: 'ai', aiDifficulty: 'normal',
      players: [
        { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
        { id: 'P2', name: 'AI', color: '#e11d48', isAi: true },
      ],
    };
    const state = createInitialState(aiConfig);
    const bad = { ...state, config: { ...state.config, mode: 'local' } };
    expect(validateGameState(bad)).toBe(false);
  });

  it('returns false when player missing id', () => {
    const state = createInitialState(defaultConfig);
    const bad = { ...state, config: { ...state.config, players: [{ name: 'X', isAi: false }, { id: 'P2', name: 'Y', isAi: false }] } };
    expect(validateGameState(bad)).toBe(false);
  });

  it('returns false when player missing isAi', () => {
    const state = createInitialState(defaultConfig);
    const bad = { ...state, config: { ...state.config, players: [{ id: 'P1', name: 'X' }, { id: 'P2', name: 'Y', isAi: false }] } };
    expect(validateGameState(bad)).toBe(false);
  });

  it('returns false when edgeOwners count mismatches selectedEdges count', () => {
    const state = createInitialState(defaultConfig);
    const bad = { ...state, selectedEdges: [edgeId('h', 0, 0)], edgeOwners: {} };
    expect(validateGameState(bad)).toBe(false);
  });

  it('returns false when selectedEdge has no matching edgeOwner', () => {
    const state = createInitialState(defaultConfig);
    const bad = { ...state, selectedEdges: [edgeId('h', 0, 0)], edgeOwners: { 'e:h:0:1': 'P1' } };
    expect(validateGameState(bad)).toBe(false);
  });

  it('returns false when scores do not match claimedBoxes', () => {
    const state = createInitialState(defaultConfig);
    const bad = { ...state, scores: { P1: 5, P2: 0 } };
    expect(validateGameState(bad)).toBe(false);
  });
});

describe('migratePersistedGame', () => {
  it('returns state for valid persisted game', () => {
    const state = createInitialState(defaultConfig);
    const data: PersistedGame = { version: 1, state };
    const result = migratePersistedGame(data);
    expect(result).not.toBeNull();
    expect(result!.gameId).toBe(state.gameId);
  });

  it('migrates legacy state without edgeOwners', () => {
    const state = createInitialState(defaultConfig);
    const { edgeOwners: _edgeOwners, ...partialState } = state;
    void _edgeOwners;
    const data = { version: 1, state: partialState } as unknown as PersistedGame;
    const result = migratePersistedGame(data);
    expect(result).not.toBeNull();
  });

  it('returns null for invalid version', () => {
    const data = { version: 2, state: {} } as unknown as PersistedGame;
    expect(migratePersistedGame(data)).toBeNull();
  });

  it('does not mutate the input state object', () => {
    const state = createInitialState(defaultConfig);
    const raw = JSON.parse(JSON.stringify(state)) as Record<string, unknown>;
    delete raw.edgeOwners;
    const data = { version: 1, state: raw } as unknown as PersistedGame;
    migratePersistedGame(data);
    expect('edgeOwners' in raw).toBe(false);
  });
});

describe('validateGameState strictness (F6)', () => {
  it('rejects swapped player order', () => {
    const state = createInitialState(defaultConfig);
    const bad = {
      ...state,
      config: {
        ...state.config,
        players: [state.config.players[1], state.config.players[0]],
      },
    };
    expect(validateGameState(bad)).toBe(false);
  });

  it('rejects null history entries', () => {
    const state = createInitialState(defaultConfig);
    const bad = { ...state, history: [null] };
    expect(validateGameState(bad)).toBe(false);
  });

  it('rejects history entries without state or move', () => {
    const state = createInitialState(defaultConfig);
    expect(validateGameState({ ...state, history: [{ move: {} }] })).toBe(false);
    expect(validateGameState({ ...state, history: [{ state: {} }] })).toBe(false);
  });

  it('rejects out-of-range board sizes', () => {
    const state = createInitialState(defaultConfig);
    const bad = {
      ...state,
      config: { ...state.config, rows: 1 },
      board: { ...state.board, rows: 1 },
    };
    expect(validateGameState(bad)).toBe(false);
  });
});
