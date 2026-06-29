import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAiTurn } from '../hooks/useAiTurn';
import { createInitialState, applyMove } from '../game/rules';
import { edgeId } from '../game/ids';
import type { GameConfig } from '../game/types';

const aiConfig: GameConfig = {
  rows: 2,
  cols: 2,
  mode: 'ai',
  aiDifficulty: 'normal',
  players: [
    { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
    { id: 'P2', name: 'AI', color: '#e11d48', isAi: true },
  ],
};

describe('useAiTurn', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('dispatches a move after delayMs when it is AI turn', () => {
    let state = createInitialState(aiConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    expect(state.currentPlayer).toBe('P2');

    const dispatch = vi.fn();

    renderHook(() => useAiTurn({ state, dispatch, delayMs: 600 }));

    expect(dispatch).not.toHaveBeenCalled();

    act(() => { vi.advanceTimersByTime(600); });

    expect(dispatch).toHaveBeenCalledTimes(1);
    const action = dispatch.mock.calls[0][0] as { type: string; playerId: string };
    expect(action.type).toBe('SELECT_EDGE');
    expect(action.playerId).toBe('P2');
  });

  it('does not dispatch when it is not AI turn', () => {
    const state = createInitialState(aiConfig);
    const dispatch = vi.fn();

    renderHook(() => useAiTurn({ state, dispatch, delayMs: 600 }));

    act(() => { vi.advanceTimersByTime(600); });

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('does not dispatch when game is over', () => {
    let state = createInitialState(aiConfig);
    const edges = [
      edgeId('h', 0, 0), edgeId('h', 0, 1),
      edgeId('h', 1, 0), edgeId('h', 1, 1),
      edgeId('h', 2, 0), edgeId('h', 2, 1),
      edgeId('v', 0, 0), edgeId('v', 0, 1), edgeId('v', 0, 2),
      edgeId('v', 1, 0), edgeId('v', 1, 1), edgeId('v', 1, 2),
    ];
    for (const e of edges) state = applyMove(state, e);
    expect(state.status).toBe('gameOver');

    const dispatch = vi.fn();
    renderHook(() => useAiTurn({ state, dispatch, delayMs: 600 }));

    act(() => { vi.advanceTimersByTime(600); });

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('cancels pending timeout when state changes away from AI turn', () => {
    const state = createInitialState(aiConfig);
    const dispatch = vi.fn();

    renderHook(() => useAiTurn({ state, dispatch, delayMs: 600 }));

    act(() => { vi.advanceTimersByTime(600); });
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('schedules a second move when AI completes a box and keeps the turn (N1 fix)', () => {
    let state = createInitialState(aiConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    state = applyMove(state, edgeId('v', 0, 0));
    state = applyMove(state, edgeId('h', 1, 0));

    expect(state.currentPlayer).toBe('P2');

    const lastEdgeOfBox = edgeId('v', 0, 1);
    expect(state.selectedEdges).not.toContain(lastEdgeOfBox);

    const afterScoring = applyMove(state, lastEdgeOfBox);
    expect(afterScoring.scores.P2).toBe(1);
    expect(afterScoring.currentPlayer).toBe('P2');
    expect(afterScoring.status).toBe('playing');

    const dispatch = vi.fn();
    renderHook(() => useAiTurn({ state: afterScoring, dispatch, delayMs: 600 }));

    act(() => { vi.advanceTimersByTime(600); });

    expect(dispatch).toHaveBeenCalledTimes(1);
    const action = dispatch.mock.calls[0][0] as { type: string; playerId: string };
    expect(action.type).toBe('SELECT_EDGE');
    expect(action.playerId).toBe('P2');
  });

  it('continues AI moves across consecutive bonus turns', () => {
    let state = createInitialState(aiConfig);

    state = applyMove(state, edgeId('h', 0, 0));
    state = applyMove(state, edgeId('v', 0, 0));
    state = applyMove(state, edgeId('h', 1, 0));
    state = applyMove(state, edgeId('v', 0, 1));

    expect(state.scores.P2).toBe(1);
    expect(state.currentPlayer).toBe('P2');

    const dispatch = vi.fn();
    renderHook(({ state: s }) => useAiTurn({ state: s, dispatch, delayMs: 600 }), { initialProps: { state } });

    act(() => { vi.advanceTimersByTime(600); });

    expect(dispatch).toHaveBeenCalledTimes(1);
    const action = dispatch.mock.calls[0][0] as { type: string; playerId: string };
    expect(action.type).toBe('SELECT_EDGE');
    expect(action.playerId).toBe('P2');
  });

  it('cancels pending AI timeout on reset/undo', () => {
    let state = createInitialState(aiConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    expect(state.currentPlayer).toBe('P2');

    const dispatch = vi.fn();
    const { rerender } = renderHook(
      ({ state: s }) => useAiTurn({ state: s, dispatch, delayMs: 600 }),
      { initialProps: { state } },
    );

    const resetState = createInitialState(aiConfig);
    rerender({ state: resetState });

    act(() => { vi.advanceTimersByTime(1200); });

    expect(dispatch).not.toHaveBeenCalled();
  });
});
