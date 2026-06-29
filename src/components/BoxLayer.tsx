import React from 'react';
import type { BoardLayout, BoxId, Player, PlayerId } from '../game/types';
import { getPlayerById } from '../game/rules';

type BoxLayerProps = {
  boxes: BoxId[];
  claimedBoxes: Record<BoxId, string | null>;
  players: [Player, Player];
  layout: BoardLayout;
  lastCompletedBoxes: BoxId[];
};

export const BoxLayer: React.FC<BoxLayerProps> = React.memo(
  ({ boxes, claimedBoxes, players, layout, lastCompletedBoxes }) => {
    return (
      <g className="box-layer">
        {boxes.map((bId) => {
          const owner = claimedBoxes[bId];
          if (!owner) return null;

          const player = getPlayerById(players, owner as PlayerId);
          const rect = layout.getBoxRect(bId);
          const isRecent = lastCompletedBoxes.includes(bId);

          return (
            <rect
              key={bId}
              x={rect.x}
              y={rect.y}
              width={rect.width}
              height={rect.height}
              fill={player.color}
              fillOpacity={0.2}
              className={isRecent ? 'box-completed-animation' : ''}
            >
              {isRecent && (
                <animate
                  attributeName="fillOpacity"
                  from="0"
                  to="0.2"
                  dur="0.3s"
                  fill="freeze"
                />
              )}
            </rect>
          );
        })}
      </g>
    );
  },
);

BoxLayer.displayName = 'BoxLayer';
