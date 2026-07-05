import type { GameState, PersistedGame } from './types';
import { isValidBoardSize } from './board';

export const CURRENT_SAVE_VERSION = 1;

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
  if (playersArr[0].id !== 'P1' || playersArr[1].id !== 'P2') return false;
  if (cfg.mode === 'ai' && !playersArr.some((p) => p.isAi === true)) return false;
  if (cfg.mode === 'local' && playersArr.some((p) => p.isAi === true)) return false;

  const board = s.board as Record<string, unknown>;
  if (typeof board.rows !== 'number' || typeof board.cols !== 'number') return false;
  if (!Array.isArray(board.horizontalEdges) || !Array.isArray(board.verticalEdges)) return false;
  if (!Array.isArray(board.boxes)) return false;

  if (board.rows !== cfg.rows || board.cols !== cfg.cols) return false;
  if (!isValidBoardSize(board.rows, board.cols)) return false;

  for (const h of s.history as unknown[]) {
    if (!h || typeof h !== 'object') return false;
    const entry = h as Record<string, unknown>;
    if (!entry.state || typeof entry.state !== 'object') return false;
    if (!entry.move || typeof entry.move !== 'object') return false;
  }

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
  const raw = data.state as Record<string, unknown> | null;
  if (!raw) return null;

  const migrated: unknown = {
    ...raw,
    edgeOwners: raw.edgeOwners ?? {},
    gameId: raw.gameId ?? `migrated-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  };

  if (validateGameState(migrated)) return migrated;
  return null;
}
