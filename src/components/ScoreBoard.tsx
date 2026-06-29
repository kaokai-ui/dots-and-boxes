import React from 'react';
import type { GameState, Player } from '../game/types';
import { PlayerBadge } from './PlayerBadge';
import { selectGameProgress } from '../game/selectors';

type ScoreBoardProps = {
  state: GameState;
};

export const ScoreBoard: React.FC<ScoreBoardProps> = ({ state }) => {
  const progress = selectGameProgress(state);

  return (
    <div className="score-board">
      <div className="score-board__players">
        {state.config.players.map((player: Player) => (
          <PlayerBadge
            key={player.id}
            player={player}
            score={state.scores[player.id]}
            isCurrent={state.currentPlayer === player.id && state.status === 'playing'}
          />
        ))}
      </div>
      {state.status === 'playing' && (
        <div className="score-board__progress">
          進度：{progress.selectedEdges} / {progress.totalEdges}（{progress.percent}%）
        </div>
      )}
    </div>
  );
};
