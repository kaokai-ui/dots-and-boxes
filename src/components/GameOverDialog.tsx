import React, { useRef, useEffect, useCallback } from 'react';
import type { GameState, PlayerId } from '../game/types';
import { selectResult } from '../game/selectors';
import { getPlayerById } from '../game/rules';

type GameOverDialogProps = {
  state: GameState;
  open: boolean;
  onRestart: () => void;
  onOpenSettings: () => void;
  onClose: () => void;
};

export const GameOverDialog: React.FC<GameOverDialogProps> = ({
  state,
  open,
  onRestart,
  onOpenSettings,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const prevOpenRef = useRef(false);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      dialogRef.current?.focus();
    }
    prevOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, handleKeyDown]);

  if (!open) return null;

  const result = selectResult(state);
  const winnerPlayer = result.winner && result.winner !== 'draw'
    ? getPlayerById(state.config.players, result.winner as PlayerId)
    : null;
  const titleColor = winnerPlayer?.color ?? 'var(--color-text)';

  return (
    <div className="overlay overlay--z200">
      <div
        ref={dialogRef}
        className="dialog dialog--compact"
        role="dialog"
        aria-label="遊戲結束"
        aria-modal="true"
        tabIndex={-1}
      >
        <h2 className="dialog__icon" style={{ color: titleColor }}>
          {result.winner === 'draw' ? '🤝' : '🏆'}
        </h2>
        <h3 className="dialog__subtitle" style={{ color: titleColor }}>
          {result.message}
        </h3>

        <div className="dialog__scores">
          {state.config.players.map((player) => (
            <div key={player.id}>
              <div className="dialog__score-name" style={{ color: player.color }}>
                {player.name}
              </div>
              <div className="dialog__score-value" style={{ color: player.color }}>
                {state.scores[player.id]}
              </div>
            </div>
          ))}
        </div>

        <div className="dialog__actions">
          <button className="btn btn--primary" onClick={onRestart}>
            再玩一次
          </button>
          <button className="btn btn--ghost" onClick={() => { onClose(); onOpenSettings(); }}>
            調整設定
          </button>
        </div>
      </div>
    </div>
  );
};
