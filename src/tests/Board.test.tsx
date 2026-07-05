import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Board } from '../components/Board';
import { createInitialState, applyMove } from '../game/rules';
import { edgeId } from '../game/ids';
import type { GameConfig } from '../game/types';

const localConfig: GameConfig = {
  rows: 2,
  cols: 2,
  mode: 'local',
  players: [
    { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
    { id: 'P2', name: 'Player 2', color: '#e11d48', isAi: false },
  ],
};

const aiConfig: GameConfig = {
  ...localConfig,
  mode: 'ai',
  aiDifficulty: 'normal',
  players: [
    { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
    { id: 'P2', name: 'AI', color: '#e11d48', isAi: true },
  ],
};

describe('Board', () => {
  it('renders a hit area for every open edge on a human turn', () => {
    const state = createInitialState(localConfig);
    const { container } = render(<Board state={state} onSelectEdge={() => {}} />);
    // 2x2 board has 12 edges, all open
    expect(container.querySelectorAll('.edge-hitarea')).toHaveLength(12);
  });

  it('clicking an edge calls onSelectEdge with the edge id and current player', () => {
    const state = createInitialState(localConfig);
    const onSelectEdge = vi.fn();
    const { container } = render(<Board state={state} onSelectEdge={onSelectEdge} />);

    const hitArea = container.querySelector(`[aria-label="Select edge ${edgeId('h', 0, 0)}"]`);
    expect(hitArea).not.toBeNull();
    fireEvent.click(hitArea!);

    expect(onSelectEdge).toHaveBeenCalledTimes(1);
    expect(onSelectEdge).toHaveBeenCalledWith(edgeId('h', 0, 0), 'P1');
  });

  it('supports selecting an edge with the keyboard', () => {
    const state = createInitialState(localConfig);
    const onSelectEdge = vi.fn();
    const { container } = render(<Board state={state} onSelectEdge={onSelectEdge} />);

    const hitArea = container.querySelector(`[aria-label="Select edge ${edgeId('v', 0, 0)}"]`);
    fireEvent.keyDown(hitArea!, { key: 'Enter' });

    expect(onSelectEdge).toHaveBeenCalledWith(edgeId('v', 0, 0), 'P1');
  });

  it('renders a selected edge without a hit area', () => {
    let state = createInitialState(localConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    const { container } = render(<Board state={state} onSelectEdge={() => {}} />);

    expect(container.querySelectorAll('.edge-selected')).toHaveLength(1);
    expect(container.querySelectorAll('.edge-hitarea')).toHaveLength(11);
  });

  it('disables all hit areas when it is the AI turn (A1 regression)', () => {
    let state = createInitialState(aiConfig);
    state = applyMove(state, edgeId('h', 0, 0));
    expect(state.currentPlayer).toBe('P2');

    const { container } = render(<Board state={state} onSelectEdge={() => {}} />);
    expect(container.querySelectorAll('.edge-hitarea')).toHaveLength(0);
  });

  it('disables all hit areas when the game is over', () => {
    let state = createInitialState(localConfig);
    const edges = [
      edgeId('h', 0, 0), edgeId('h', 0, 1),
      edgeId('h', 1, 0), edgeId('h', 1, 1),
      edgeId('h', 2, 0), edgeId('h', 2, 1),
      edgeId('v', 0, 0), edgeId('v', 0, 1), edgeId('v', 0, 2),
      edgeId('v', 1, 0), edgeId('v', 1, 1), edgeId('v', 1, 2),
    ];
    for (const e of edges) state = applyMove(state, e);
    expect(state.status).toBe('gameOver');

    const { container } = render(<Board state={state} onSelectEdge={() => {}} />);
    expect(container.querySelectorAll('.edge-hitarea')).toHaveLength(0);
  });

  it('renders claimed boxes with the owning player color', () => {
    let state = createInitialState(localConfig);
    // complete box b:0:0
    state = applyMove(state, edgeId('h', 0, 0));
    state = applyMove(state, edgeId('v', 0, 1));
    state = applyMove(state, edgeId('h', 1, 0));
    state = applyMove(state, edgeId('v', 0, 0));
    expect(state.scores.P2).toBe(1);

    const { container } = render(<Board state={state} onSelectEdge={() => {}} />);
    const boxes = container.querySelectorAll('.box-layer rect');
    expect(boxes).toHaveLength(1);
    expect(boxes[0]).toHaveAttribute('fill', '#e11d48');
  });
});
