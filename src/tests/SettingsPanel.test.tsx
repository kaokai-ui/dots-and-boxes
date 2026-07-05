import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { SettingsPanel } from '../components/SettingsPanel';
import type { GameConfig } from '../game/types';

const localConfig: GameConfig = {
  rows: 4,
  cols: 4,
  mode: 'local',
  players: [
    { id: 'P1', name: 'Player 1', color: '#2563eb', isAi: false },
    { id: 'P2', name: 'Player 2', color: '#e11d48', isAi: false },
  ],
};

function renderPanel(overrides: Partial<ComponentProps<typeof SettingsPanel>> = {}) {
  const onClose = vi.fn();
  const onStartGame = vi.fn();
  const props = {
    initialConfig: localConfig,
    open: true,
    onClose,
    onStartGame,
    ...overrides,
  };
  const utils = render(<SettingsPanel {...props} />);
  return { ...utils, onClose, onStartGame };
}

describe('SettingsPanel', () => {
  it('renders nothing when closed', () => {
    renderPanel({ open: false });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows difficulty buttons only in AI mode', () => {
    renderPanel();
    expect(screen.queryByText('困難')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('AI 對戰'));
    expect(screen.getByText('困難')).toBeInTheDocument();

    fireEvent.click(screen.getByText('本機雙人'));
    expect(screen.queryByText('困難')).not.toBeInTheDocument();
  });

  it('starts an AI game with P2 named "AI" even when a custom name was set (F4 regression)', () => {
    const { onClose, onStartGame } = renderPanel();

    fireEvent.change(screen.getByPlaceholderText('Player 2'), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByText('AI 對戰'));
    fireEvent.click(screen.getByText('開始新局'));

    expect(onStartGame).toHaveBeenCalledTimes(1);
    const config = onStartGame.mock.calls[0][0] as GameConfig;
    expect(config.mode).toBe('ai');
    expect(config.players[1].name).toBe('AI');
    expect(config.players[1].isAi).toBe(true);
    expect(onClose).toHaveBeenCalled();
  });

  it('preserves the custom P2 name when switching to AI mode and back (F4 regression)', () => {
    const { onStartGame } = renderPanel();

    fireEvent.change(screen.getByPlaceholderText('Player 2'), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByText('AI 對戰'));
    expect(screen.getByPlaceholderText('Player 2')).toHaveValue('AI');
    expect(screen.getByPlaceholderText('Player 2')).toBeDisabled();

    fireEvent.click(screen.getByText('本機雙人'));
    expect(screen.getByPlaceholderText('Player 2')).toHaveValue('Bob');

    fireEvent.click(screen.getByText('開始新局'));
    const config = onStartGame.mock.calls[0][0] as GameConfig;
    expect(config.players[1].name).toBe('Bob');
    expect(config.players[1].isAi).toBe(false);
  });

  it('starts a game with the selected board size and default names when inputs are cleared', () => {
    const { onStartGame } = renderPanel();

    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '6' } });
    fireEvent.change(selects[1], { target: { value: '3' } });
    fireEvent.change(screen.getByPlaceholderText('Player 1'), { target: { value: '' } });
    fireEvent.click(screen.getByText('開始新局'));

    const config = onStartGame.mock.calls[0][0] as GameConfig;
    expect(config.rows).toBe(6);
    expect(config.cols).toBe(3);
    expect(config.players[0].name).toBe('Player 1');
  });

  it('closes without starting a game when cancel is clicked', () => {
    const { onClose, onStartGame } = renderPanel();

    fireEvent.click(screen.getByText('取消'));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onStartGame).not.toHaveBeenCalled();
  });

  it('closes when the backdrop is clicked', () => {
    const { onClose, container } = renderPanel();

    fireEvent.click(container.querySelector('.overlay')!);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not close when clicking inside the dialog', () => {
    const { onClose } = renderPanel();

    fireEvent.click(screen.getByRole('dialog'));

    expect(onClose).not.toHaveBeenCalled();
  });
});
