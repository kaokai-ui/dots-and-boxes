import React from 'react';
import type { GameState, EdgeId, PlayerId } from '../game/types';
import { Board } from './Board';
import { ScoreBoard } from './ScoreBoard';
import { ControlBar } from './ControlBar';
import { useMediaQuery } from '../hooks/useMediaQuery';

type GameShellProps = {
  state: GameState;
  onSelectEdge: (edgeId: EdgeId, playerId: PlayerId) => void;
  onUndo: () => void;
  onReset: () => void;
  onOpenSettings: () => void;
  canUndo: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  vibrationEnabled: boolean;
  onToggleVibration: () => void;
};

export const GameShell: React.FC<GameShellProps> = ({
  state,
  onSelectEdge,
  onUndo,
  onReset,
  onOpenSettings,
  canUndo,
  soundEnabled,
  onToggleSound,
  vibrationEnabled,
  onToggleVibration,
}) => {
  const isLandscape = useMediaQuery('(orientation: landscape) and (max-width: 1023px)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  if (isDesktop || isLandscape) {
    return (
      <div className="game-shell game-shell--landscape">
        <div className="game-shell__board-area">
          <Board state={state} onSelectEdge={onSelectEdge} />
        </div>
        <div
          className="game-shell__sidebar"
          style={{ width: isDesktop ? '300px' : '240px' }}
        >
          <ScoreBoard state={state} />
          <ControlBar
            canUndo={canUndo}
            onUndo={onUndo}
            onReset={onReset}
            onOpenSettings={onOpenSettings}
            soundEnabled={soundEnabled}
            onToggleSound={onToggleSound}
            vibrationEnabled={vibrationEnabled}
            onToggleVibration={onToggleVibration}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="game-shell game-shell--portrait">
      <div className="game-shell__portrait-score">
        <ScoreBoard state={state} />
      </div>
      <div className="game-shell__portrait-board">
        <Board state={state} onSelectEdge={onSelectEdge} />
      </div>
      <div className="game-shell__portrait-controls">
        <ControlBar
          canUndo={canUndo}
          onUndo={onUndo}
          onReset={onReset}
          onOpenSettings={onOpenSettings}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          vibrationEnabled={vibrationEnabled}
          onToggleVibration={onToggleVibration}
        />
      </div>
    </div>
  );
};
