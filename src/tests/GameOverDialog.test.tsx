import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { GameOverDialog } from '../components/GameOverDialog';
import { createInitialState, applyMove } from '../game/rules';
import { edgeId } from '../game/ids';
import type { GameConfig, GameState } from '../game/types';

const localConfig: GameConfig = {
  rows: 2,
  cols: 2,
  mode: 'local',
  players: [
    { id: 'P1', name: 'Alice', color: '#2563eb', isAi: false },
    { id: 'P2', name: 'Bob', color: '#e11d48', isAi: false },
  ],
};

function buildGameOverState(): GameState {
  let state = createInitialState(localConfig);
  // This order lets P1 (Alice) close all four boxes with the last two moves: 4-0.
  const edges = [
    edgeId('h', 0, 0), edgeId('h', 0, 1),
    edgeId('h', 1, 0), edgeId('h', 1, 1),
    edgeId('h', 2, 0), edgeId('h', 2, 1),
    edgeId('v', 0, 0), edgeId('v', 0, 2),
    edgeId('v', 1, 0), edgeId('v', 1, 2),
    edgeId('v', 0, 1), edgeId('v', 1, 1),
  ];
  for (const e of edges) state = applyMove(state, e);
  return state;
}

function renderDialog(overrides: Partial<ComponentProps<typeof GameOverDialog>> = {}) {
  const props = {
    state: buildGameOverState(),
    open: true,
    onRestart: vi.fn(),
    onOpenSettings: vi.fn(),
    onClose: vi.fn(),
    ...overrides,
  };
  const utils = render(<GameOverDialog {...props} />);
  return { ...utils, props };
}

describe('GameOverDialog', () => {
  it('renders nothing when closed', () => {
    renderDialog({ open: false });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the winner message and both player scores', () => {
    const { props } = renderDialog();
    const { state } = props;
    expect(state.status).toBe('gameOver');
    expect(state.scores).toEqual({ P1: 4, P2: 0 });

    expect(screen.getByText('Alice 獲勝！')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('calls onRestart when "再玩一次" is clicked', () => {
    const { props } = renderDialog();

    fireEvent.click(screen.getByText('再玩一次'));

    expect(props.onRestart).toHaveBeenCalledTimes(1);
  });

  it('closes the dialog before opening settings (B1 regression)', () => {
    const { props } = renderDialog();

    fireEvent.click(screen.getByText('調整設定'));

    expect(props.onClose).toHaveBeenCalledTimes(1);
    expect(props.onOpenSettings).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape', () => {
    const { props } = renderDialog();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('does not listen for Escape when closed', () => {
    const { props } = renderDialog({ open: false });

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(props.onClose).not.toHaveBeenCalled();
  });
});
