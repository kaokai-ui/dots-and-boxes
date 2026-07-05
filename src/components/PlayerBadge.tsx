import type { Player } from '../game/types';
import React from 'react';

type PlayerBadgeProps = {
  player: Player;
  score: number;
  isCurrent: boolean;
};

export const PlayerBadge: React.FC<PlayerBadgeProps> = ({ player, score, isCurrent }) => {
  return (
    <div
      className={`player-badge ${isCurrent ? 'player-badge--active' : ''}`}
      style={isCurrent ? { '--badge-color': player.color } as React.CSSProperties : undefined}
    >
      <div
        className="player-badge__avatar"
        style={{ background: player.color }}
      >
        {(player.name?.trim() || '?').charAt(0).toUpperCase()}
      </div>
      <div style={{ flex: 1 }}>
        <div
          className={`player-badge__name ${isCurrent ? 'player-badge__name--active' : ''}`}
          style={isCurrent ? { color: player.color } : undefined}
        >
          {player.name}
        </div>
      </div>
      <div
        className={`player-badge__score ${isCurrent ? 'score-bounce' : ''}`}
        style={{ color: player.color }}
      >
        {score}
      </div>
    </div>
  );
};
