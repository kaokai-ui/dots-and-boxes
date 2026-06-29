import React from 'react';
import { IconButton } from './IconButton';

type ControlBarProps = {
  canUndo: boolean;
  onUndo: () => void;
  onReset: () => void;
  onOpenSettings: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  vibrationEnabled: boolean;
  onToggleVibration: () => void;
};

export const ControlBar: React.FC<ControlBarProps> = ({
  canUndo,
  onUndo,
  onReset,
  onOpenSettings,
  soundEnabled,
  onToggleSound,
  vibrationEnabled,
  onToggleVibration,
}) => {
  return (
    <div className="control-bar">
      <IconButton
        label="悔棋"
        icon="↩"
        onClick={onUndo}
        disabled={!canUndo}
      />
      <IconButton
        label="音效"
        icon={soundEnabled ? '🔊' : '🔇'}
        onClick={onToggleSound}
      />
      <IconButton
        label="震動"
        icon={vibrationEnabled ? '📳' : '📴'}
        onClick={onToggleVibration}
      />
      <IconButton
        label="新局"
        icon="🔄"
        onClick={onReset}
      />
      <IconButton
        label="設定"
        icon="⚙"
        onClick={onOpenSettings}
      />
    </div>
  );
};
