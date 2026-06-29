import type { GameState, GameConfig, GameStats, PersistedGame, PersistedSettings } from './types';

const CURRENT_SAVE_VERSION = 1;

const SETTINGS_KEY = 'dots-boxes.settings.v1';
const GAME_KEY = 'dots-boxes.game.v1';
const STATS_KEY = 'dots-boxes.stats.v1';

export function validateGameState(state: unknown): state is GameState {
  if (!state || typeof state !== 'object') return false;
  const s = state as Record<string, unknown>;
  if (!s.config || typeof s.config !== 'object') return false;
  if (!s.board || typeof s.board !== 'object') return false;
  if (typeof s.status !== 'string') return false;
  if (typeof s.currentPlayer !== 'string') return false;
  if (!Array.isArray(s.selectedEdges)) return false;
  if (!s.edgeOwners || typeof s.edgeOwners !== 'object') return false;
  if (!s.claimedBoxes || typeof s.claimedBoxes !== 'object') return false;
  if (!s.scores || typeof s.scores !== 'object') return false;
  if (!Array.isArray(s.history)) return false;

  const cfg = s.config as Record<string, unknown>;
  if (typeof cfg.rows !== 'number' || typeof cfg.cols !== 'number') return false;
  if (!Array.isArray(cfg.players) || (cfg.players as unknown[]).length !== 2) return false;
  if (typeof cfg.mode !== 'string') return false;
  if (cfg.mode !== 'local' && cfg.mode !== 'ai') return false;

  const playersArr = cfg.players as Record<string, unknown>[];
  for (const p of playersArr) {
    if (!p || typeof p !== 'object') return false;
    if (typeof p.id !== 'string' || typeof p.isAi !== 'boolean') return false;
  }
  if (cfg.mode === 'ai' && !playersArr.some((p) => p.isAi === true)) return false;
  if (cfg.mode === 'local' && playersArr.some((p) => p.isAi === true)) return false;

  const board = s.board as Record<string, unknown>;
  if (typeof board.rows !== 'number' || typeof board.cols !== 'number') return false;
  if (!Array.isArray(board.horizontalEdges) || !Array.isArray(board.verticalEdges)) return false;
  if (!Array.isArray(board.boxes)) return false;

  if (board.rows !== cfg.rows || board.cols !== cfg.cols) return false;

  if (!s.gameId || typeof s.gameId !== 'string') return false;
  if (!(s.currentPlayer === 'P1' || s.currentPlayer === 'P2')) return false;

  for (const e of s.selectedEdges as unknown[]) {
    if (typeof e !== 'string') return false;
  }

  const owners = s.edgeOwners as Record<string, unknown>;
  for (const val of Object.values(owners)) {
    if (val !== 'P1' && val !== 'P2') return false;
  }

  const edgeOwnerKeys = Object.keys(owners);
  if (edgeOwnerKeys.length !== (s.selectedEdges as unknown[]).length) return false;
  for (const e of s.selectedEdges as string[]) {
    if (!(e in owners)) return false;
  }

  const scores = s.scores as Record<string, unknown>;
  if (typeof scores.P1 !== 'number' || typeof scores.P2 !== 'number') return false;

  const claimed = s.claimedBoxes as Record<string, unknown>;
  let claimedP1 = 0;
  let claimedP2 = 0;
  for (const val of Object.values(claimed)) {
    if (val === 'P1') claimedP1++;
    else if (val === 'P2') claimedP2++;
  }
  if (scores.P1 !== claimedP1 || scores.P2 !== claimedP2) return false;

  return true;
}

export function migratePersistedGame(data: PersistedGame): GameState | null {
  if (!data || data.version !== 1) return null;
  const state = data.state as Record<string, unknown>;
  if (!state) return null;

  if (!state.edgeOwners) {
    (state as Record<string, unknown>).edgeOwners = {};
  }
  if (!state.gameId) {
    (state as Record<string, unknown>).gameId = `migrated-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  const migrated = data.state as unknown;
  if (validateGameState(migrated)) return migrated as GameState;
  return null;
}

export function saveGame(state: GameState): void {
  try {
    const data: PersistedGame = { version: CURRENT_SAVE_VERSION, state };
    localStorage.setItem(GAME_KEY, JSON.stringify(data));
  } catch {
    // storage full or unavailable
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as PersistedGame;
    if (!data || data.version !== CURRENT_SAVE_VERSION) return null;
    return migratePersistedGame(data);
  } catch {
    return null;
  }
}

export function clearSavedGame(): void {
  localStorage.removeItem(GAME_KEY);
}

export function saveSettings(config: Partial<GameConfig>, soundEnabled: boolean, vibrationEnabled: boolean): void {
  try {
    const data: PersistedSettings = { version: 1, config, soundEnabled, vibrationEnabled };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function loadSettings(): PersistedSettings | null {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as PersistedSettings;
    if (!data || data.version !== 1) return null;
    return data;
  } catch {
    return null;
  }
}

export function clearSettings(): void {
  localStorage.removeItem(SETTINGS_KEY);
}

export function saveStats(stats: GameStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function loadStats(): GameStats | null {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as GameStats;
    if (!data || data.version !== 1) return null;
    return data;
  } catch {
    return null;
  }
}

export function serializeGame(state: GameState): string {
  return JSON.stringify({ version: 1, state });
}

export function deserializeGame(json: string): GameState | null {
  try {
    const data = JSON.parse(json) as PersistedGame;
    if (!data || data.version !== CURRENT_SAVE_VERSION) return null;
    return migratePersistedGame(data);
  } catch {
    return null;
  }
}
