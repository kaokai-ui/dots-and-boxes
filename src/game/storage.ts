import type { GameState, GameConfig, GameStats, PersistedGame, PersistedSettings } from './types';
import { CURRENT_SAVE_VERSION, migratePersistedGame } from './persistence';

const SETTINGS_KEY = 'dots-boxes.settings.v1';
const GAME_KEY = 'dots-boxes.game.v1';
const STATS_KEY = 'dots-boxes.stats.v1';

export { CURRENT_SAVE_VERSION, validateGameState, migratePersistedGame } from './persistence';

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
  return JSON.stringify({ version: CURRENT_SAVE_VERSION, state });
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
