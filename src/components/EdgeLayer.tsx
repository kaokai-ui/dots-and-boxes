import React from 'react';
import type { BoardLayout, EdgeId, PlayerId, Player } from '../game/types';
import { getPlayerById } from '../game/rules';

type EdgeLayerProps = {
  edges: EdgeId[];
  selectedEdges: Set<EdgeId>;
  edgeOwners: Record<EdgeId, PlayerId>;
  players: [Player, Player];
  layout: BoardLayout;
  disabled: boolean;
  onSelectEdge: (edgeId: EdgeId) => void;
};

export const EdgeLayer: React.FC<EdgeLayerProps> = React.memo(
  ({ edges, selectedEdges, edgeOwners = {}, players, layout, disabled, onSelectEdge }) => {
    return (
      <g className="edge-layer">
        {edges.map((eId) => {
          const { x1, y1, x2, y2 } = layout.getEdgeLine(eId);
          const isSelected = selectedEdges.has(eId);
          const owner = edgeOwners[eId];

          return (
            <g key={eId}>
              {isSelected ? (
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={owner ? getPlayerById(players, owner).color : 'var(--color-line-empty)'}
                  strokeWidth={Math.max(4, layout.cellSize * 0.04)}
                  strokeLinecap="round"
                  className="edge-selected"
                />
              ) : (
                <>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="var(--color-line-empty)"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeDasharray="4 4"
                    className="edge-empty"
                  />
                  {!disabled && (
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="transparent"
                      strokeWidth={Math.max(28, layout.cellSize * 0.3)}
                      strokeLinecap="round"
                      className="edge-hitarea"
                      style={{ cursor: 'pointer' }}
                      pointerEvents="stroke"
                      onClick={() => onSelectEdge(eId)}
                      role="button"
                      aria-label={`Select edge ${eId}`}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectEdge(eId);
                        }
                      }}
                    />
                  )}
                </>
              )}
            </g>
          );
        })}
      </g>
    );
  },
);

EdgeLayer.displayName = 'EdgeLayer';
