import React, { useRef, useEffect, useState, useMemo } from 'react';
import type { GameState, EdgeId, PlayerId } from '../game/types';
import { useBoardLayout } from '../hooks/useBoardLayout';
import { BoxLayer } from './BoxLayer';
import { EdgeLayer } from './EdgeLayer';
import { DotLayer } from './DotLayer';
import { getAllEdges } from '../game/board';
import { getPlayerById } from '../game/rules';

type BoardProps = {
  state: GameState;
  onSelectEdge: (edgeId: EdgeId, playerId: PlayerId) => void;
};

const PADDING = 20;

export const Board: React.FC<BoardProps> = ({ state, onSelectEdge }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 400 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const layout = useBoardLayout({
    rows: state.board.rows,
    cols: state.board.cols,
    width: dimensions.width,
    height: dimensions.height,
    padding: PADDING,
  });

  const selectedEdgeSet = useMemo(() => new Set(state.selectedEdges), [state.selectedEdges]);
  const allEdges = getAllEdges(state.board);

  const currentPlayer = getPlayerById(state.config.players, state.currentPlayer);
  const disabled = state.status !== 'playing' || Boolean(currentPlayer.isAi);

  const lastCompletedBoxes = state.lastMove?.completedBoxes ?? [];

  const handleSelectEdge = (edgeId: EdgeId) => {
    if (!disabled) {
      onSelectEdge(edgeId, state.currentPlayer);
    }
  };

  return (
    <div
      ref={containerRef}
      className="board-wrap"
      style={{ aspectRatio: `${state.board.cols} / ${state.board.rows}` }}
    >
      <svg
        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
        width="100%"
        height="100%"
        role="img"
        aria-label={`${state.board.rows}x${state.board.cols} Dots and Boxes board`}
      >
        <BoxLayer
          boxes={state.board.boxes}
          claimedBoxes={state.claimedBoxes}
          players={state.config.players}
          layout={layout}
          lastCompletedBoxes={lastCompletedBoxes}
        />
        <EdgeLayer
          edges={allEdges}
          selectedEdges={selectedEdgeSet}
          edgeOwners={state.edgeOwners}
          players={state.config.players}
          layout={layout}
          disabled={disabled}
          onSelectEdge={handleSelectEdge}
        />
        <DotLayer
          dotRows={state.board.dotRows}
          dotCols={state.board.dotCols}
          layout={layout}
        />
      </svg>
    </div>
  );
};
