import React from 'react';
import type { BoardLayout } from '../game/types';

type DotLayerProps = {
  dotRows: number;
  dotCols: number;
  layout: BoardLayout;
};

const DOT_RADIUS_RATIO = 0.06;

export const DotLayer: React.FC<DotLayerProps> = React.memo(({ dotRows, dotCols, layout }) => {
  const r = Math.max(layout.cellSize * DOT_RADIUS_RATIO, 4);

  return (
    <g className="dot-layer">
      {Array.from({ length: dotRows }, (_, row) =>
        Array.from({ length: dotCols }, (_, col) => {
          const { x, y } = layout.getDotPoint(row, col);
          return (
            <circle
              key={`${row}-${col}`}
              cx={x}
              cy={y}
              r={r}
              fill="var(--color-dot)"
            />
          );
        }),
      )}
    </g>
  );
});

DotLayer.displayName = 'DotLayer';
